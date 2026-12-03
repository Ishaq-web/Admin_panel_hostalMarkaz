import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Eye, Pencil, Shield, Trash2, UserCog } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import { ADMIN_HOSTEL, PAGE_SIZE } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import {
  STAFF_DEPARTMENTS,
  STAFF_ROLES,
  STAFF_STATUS_OPTIONS,
} from '../constants/staffConfig'
import { SEED_STAFF, STAFF_STORAGE_KEY } from '../data/staff'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  formatCurrency,
  formatDate,
  getStaffStats,
  resolveRoleLabel,
} from '../services/staffService'
import { monthOverMonthChange } from '../utils/stats'

export default function Staff() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const {
    items: staffList,
    toast,
    clearToast,
    removeItem,
    updateItem,
    showToast,
  } = useLocalCollection(STAFF_STORAGE_KEY, SEED_STAFF)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('Role')
  const [departmentFilter, setDepartmentFilter] = useState('Department')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [sortBy, setSortBy] = useState('Newest')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [statusTarget, setStatusTarget] = useState(null)
  const [nextStatus, setNextStatus] = useState('Active')

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const stats = useMemo(() => getStaffStats(staffList), [staffList])
  const joinDate = (s) => s.joiningDate || s.createdAt
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(staffList, () => true, joinDate),
      active: monthOverMonthChange(staffList, (s) => s.status === 'Active', joinDate),
      inactive: monthOverMonthChange(staffList, (s) => s.status === 'Inactive', joinDate),
      managers: monthOverMonthChange(staffList, (s) => s.role === 'Manager', joinDate),
      cashiers: monthOverMonthChange(staffList, (s) => s.role === 'Cashier', joinDate),
      wardens: monthOverMonthChange(
        staffList,
        (s) => s.role === 'Warden' || s.role === 'Assistant Warden',
        joinDate,
      ),
    }),
    [staffList],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let rows = staffList.filter((s) => {
      const roleLabel = resolveRoleLabel(s).toLowerCase()
      const matchesSearch =
        !q ||
        s.fullName?.toLowerCase().includes(q) ||
        s.staffCode?.toLowerCase().includes(q) ||
        s.phone?.toLowerCase().includes(q) ||
        roleLabel.includes(q)
      const matchesRole =
        roleFilter === 'Role' ||
        s.role === roleFilter ||
        (roleFilter === 'Custom Role' && s.role === 'Custom Role')
      const matchesDepartment =
        departmentFilter === 'Department' || s.department === departmentFilter
      const matchesStatus = statusFilter === 'Status' || s.status === statusFilter
      return matchesSearch && matchesRole && matchesDepartment && matchesStatus
    })

    rows = [...rows].sort((a, b) => {
      if (sortBy === 'Salary High') return Number(b.salary || 0) - Number(a.salary || 0)
      if (sortBy === 'Salary Low') return Number(a.salary || 0) - Number(b.salary || 0)
      if (sortBy === 'Oldest') {
        return new Date(a.joiningDate || 0) - new Date(b.joiningDate || 0)
      }
      return new Date(b.joiningDate || 0) - new Date(a.joiningDate || 0)
    })
    return rows
  }, [staffList, search, roleFilter, departmentFilter, statusFilter, sortBy])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Staff Management
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Manage hostel staff, roles, and access permissions for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <Link
          to={APP_ROUTES.staffNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
        >
          + Add New Staff
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <MetricCard title="Total Staff" value={stats.total} change={metricChanges.total} icon="users" iconBg="#00265C" />
        <MetricCard title="Active Staff" value={stats.active} change={metricChanges.active} icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Inactive Staff" value={stats.inactive} change={metricChanges.inactive} icon="inactive" iconBg="#FF9800" />
        <MetricCard title="Managers" value={stats.managers} change={metricChanges.managers} icon="users" iconBg="#7894C8" />
        <MetricCard title="Cashiers" value={stats.cashiers} change={metricChanges.cashiers} icon="wallet" iconBg="#9783D2" />
        <MetricCard title="Wardens" value={stats.wardens} change={metricChanges.wardens} icon="home" iconBg="#4CAF7A" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Staff List</h2>
          <div className="flex flex-wrap gap-[10px]">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search"
              className="h-[38px] rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] text-[13px] outline-none focus:border-[#00265C] sm:w-[180px]"
            />
            <CustomSelect
              value={roleFilter}
              onChange={(v) => {
                setRoleFilter(v)
                setPage(1)
              }}
              options={['Role', ...STAFF_ROLES]}
            />
            <CustomSelect
              value={departmentFilter}
              onChange={(v) => {
                setDepartmentFilter(v)
                setPage(1)
              }}
              options={['Department', ...STAFF_DEPARTMENTS]}
            />
            <CustomSelect
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              options={['Status', ...STAFF_STATUS_OPTIONS]}
            />
            <CustomSelect
              value={sortBy}
              onChange={(v) => {
                setSortBy(v)
                setPage(1)
              }}
              options={['Newest', 'Oldest', 'Salary High', 'Salary Low']}
            />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[1180px] grid-cols-[0.9fr_1.4fr_1fr_1fr_1fr_0.9fr_1fr_0.85fr_1.25fr] gap-x-3 px-[16px] md:grid">
              {['Staff ID', 'Staff', 'Role', 'Department', 'Phone', 'Salary', 'Joined', 'Status', 'Action'].map(
                (label) => (
                  <span
                    key={label}
                    className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${label === 'Action' ? 'text-right' : ''}`}
                  >
                    {label}
                  </span>
                ),
              )}
            </div>

            <div className="flex min-w-[1180px] flex-col gap-[10px]">
              {paged.length ? (
                paged.map((member) => (
                  <div
                    key={member.id}
                    className="grid min-w-[1180px] grid-cols-[0.9fr_1.4fr_1fr_1fr_1fr_0.9fr_1fr_0.85fr_1.25fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                  >
                    <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">
                      {member.staffCode}
                    </span>
                    <div className="flex min-w-0 items-center gap-[10px]">
                      {member.profilePhoto ? (
                        <img
                          src={member.profilePhoto}
                          alt=""
                          className="h-[34px] w-[34px] rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#EEF4FF] text-[11px] font-semibold text-[#00265C]">
                          {String(member.fullName || 'S')
                            .split(' ')
                            .slice(0, 2)
                            .map((p) => p[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#121212]">
                          {member.fullName}
                        </p>
                        <p className="truncate text-[11px] text-[#98A2B3]">{member.designation}</p>
                      </div>
                    </div>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{resolveRoleLabel(member)}</span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{member.department}</span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{member.phone}</span>
                    <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">
                      {formatCurrency(member.salary)}
                    </span>
                    <span className="min-w-0 truncate text-[13px] text-[#344054]">{formatDate(member.joiningDate)}</span>
                    <div className="min-w-0 justify-self-start"><StatusBadge status={member.status} /></div>
                    <div className="flex min-w-0 items-center justify-end gap-[6px]">
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.staffDetails(member.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="View"
                      >
                        <Eye size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.staffEdit(member.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="Edit"
                      >
                        <Pencil size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusTarget(member)
                          setNextStatus(member.status === 'Active' ? 'Inactive' : 'Active')
                        }}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="Change status"
                      >
                        <UserCog size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(APP_ROUTES.staffPermissions(member.id))}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"
                        aria-label="Permissions"
                      >
                        <Shield size={15} strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(member)}
                        className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"
                        aria-label="Delete"
                      >
                        <Trash2 size={15} strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[14px] border border-dashed border-[#E6EAF0] px-[16px] py-[36px] text-center text-[13px] text-[#98A2B3]">
                  No staff records match your filters.
                </div>
              )}
            </div>
          </div>
          <PaginationFooter
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalCount={filtered.length}
            onPageChange={setPage}
          />
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Staff?"
        description={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.fullName} (${deleteTarget.staffCode})?`
            : ''
        }
        confirmLabel="Delete Staff"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          removeItem(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <ConfirmModal
        open={Boolean(statusTarget)}
        title="Change Status?"
        description={
          statusTarget
            ? `Update ${statusTarget.fullName}'s employment status to ${nextStatus}?`
            : ''
        }
        confirmLabel="Update Status"
        tone="primary"
        onCancel={() => setStatusTarget(null)}
        onConfirm={() => {
          if (!statusTarget) return
          updateItem(statusTarget.id, { status: nextStatus })
          showToast(`Status updated to ${nextStatus}`)
          setStatusTarget(null)
        }}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
