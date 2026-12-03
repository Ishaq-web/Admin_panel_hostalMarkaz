import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import {
  ADMIN_HOSTEL,
  COMPLAINT_STATUS_OPTIONS,
  COMPLAINT_PRIORITIES,
  PAGE_SIZE,
} from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS } from '../data/complaints'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { formatDate, getComplaintStats } from '../services/complaintService'
import { monthOverMonthChange } from '../utils/stats'

export default function Complaints() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const {
    items: complaints,
    toast,
    clearToast,
    removeItem,
  } = useLocalCollection(COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [priorityFilter, setPriorityFilter] = useState('Priority')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const stats = useMemo(() => getComplaintStats(complaints), [complaints])
  const complaintDate = (c) => c.submittedAt || c.updatedAt || c.createdAt
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(complaints, () => true, complaintDate),
      pending: monthOverMonthChange(complaints, (c) => c.status === 'Pending', complaintDate),
      inProgress: monthOverMonthChange(complaints, (c) => c.status === 'In Progress', complaintDate),
      resolved: monthOverMonthChange(complaints, (c) => c.status === 'Resolved', complaintDate),
    }),
    [complaints],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return complaints.filter((c) => {
      const matchesSearch =
        !q ||
        c.studentName.toLowerCase().includes(q) ||
        c.complaintCode.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'Status' || c.status === statusFilter
      const matchesPriority = priorityFilter === 'Priority' || c.priority === priorityFilter
      return matchesSearch && matchesStatus && matchesPriority
    })
  }, [complaints, search, statusFilter, priorityFilter])

  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)))
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Complaints
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Track and resolve student complaints for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <Link
          to={APP_ROUTES.complaintNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
        >
          + Add Complaint
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Complaints" value={stats.total} change={metricChanges.total} icon="message" iconBg="#00265C" />
        <MetricCard title="Pending" value={stats.pending} change={metricChanges.pending} icon="clock" iconBg="#FF9800" />
        <MetricCard title="In Progress" value={stats.inProgress} change={metricChanges.inProgress} icon="progress" iconBg="#7894C8" />
        <MetricCard title="Resolved" value={stats.resolved} change={metricChanges.resolved} icon="active" iconBg="#4CAF7A" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Complaint List</h2>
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
            <CustomSelect value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={['Status', ...COMPLAINT_STATUS_OPTIONS]} />
            <CustomSelect value={priorityFilter} onChange={(v) => { setPriorityFilter(v); setPage(1) }} options={['Priority', ...COMPLAINT_PRIORITIES]} />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[1fr_1.3fr_1fr_1.6fr_0.8fr_0.9fr_0.85fr_0.95fr] gap-x-3 px-[16px] md:grid">
              {['ID', 'Student', 'Category', 'Description', 'Priority', 'Date', 'Status', 'Action'].map((label) => (
                <span key={label} className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${label === 'Action' ? 'text-right' : ''}`}>{label}</span>
              ))}
            </div>
            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((complaint) => (
                <div key={complaint.id} className="grid min-w-[980px] grid-cols-[1fr_1.3fr_1fr_1.6fr_0.8fr_0.9fr_0.85fr_0.95fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]">
                  <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">{complaint.complaintCode}</span>
                  <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">{complaint.studentName}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{complaint.category}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{complaint.description}</span>
                  <div className="min-w-0 justify-self-start"><StatusBadge status={complaint.priority} /></div>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">{formatDate(complaint.submittedAt)}</span>
                  <div className="min-w-0 justify-self-start"><StatusBadge status={complaint.status} /></div>
                  <div className="flex min-w-0 justify-end gap-[8px]">
                    <button type="button" onClick={() => navigate(APP_ROUTES.complaintDetails(complaint.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Eye size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => navigate(APP_ROUTES.complaintEdit(complaint.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]"><Pencil size={15} strokeWidth={1.8} /></button>
                    <button type="button" onClick={() => setDeleteTarget(complaint)} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]"><Trash2 size={15} strokeWidth={1.8} /></button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">No complaints found</div>}
            </div>
          </div>
          <PaginationFooter totalCount={filtered.length} page={currentPage} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Complaint?"
        description={deleteTarget ? `Delete complaint ${deleteTarget.complaintCode}?` : ''}
        confirmLabel="Delete Complaint"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          removeItem(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />
      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}