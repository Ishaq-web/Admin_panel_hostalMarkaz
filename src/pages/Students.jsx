import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import MetricCard from '../components/common/MetricCard'
import StudentFilters from '../components/students/StudentFilters'
import StudentTable from '../components/students/StudentTable'
import { useStudents } from '../hooks/useStudents'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import {
  getAdminHostelStudents,
  getFilterOptions,
  getStudentStats,
} from '../services/studentService'
import { monthOverMonthChange } from '../utils/stats'

const DEFAULT_FILTERS = {
  search: '',
  hostel: '',
  room: '',
  status: '',
  feeStatus: '',
}

const PAGE_SIZE = 8

export default function Students() {
  const navigate = useNavigate()
  const location = useLocation()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const { students, toast, clearToast, deleteStudent, showToast } = useStudents()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    setFilters((prev) => {
      if (prev.search === headerSearch) return prev
      return { ...prev, search: headerSearch }
    })
    setPage(1)
  }, [headerSearch])

  useEffect(() => {
    const flash = location.state?.toast
    if (!flash?.message) return
    showToast(flash.message, flash.type || 'success')
    navigate(location.pathname, { replace: true, state: {} })
  }, [location.pathname, location.state, navigate, showToast])

  const hostelStudents = useMemo(() => getAdminHostelStudents(students), [students])
  const stats = useMemo(() => getStudentStats(hostelStudents), [hostelStudents])
  const filterOptions = useMemo(() => getFilterOptions(hostelStudents), [hostelStudents])
  const studentDate = (s) => s.admissionDate || s.createdAt || s.updatedAt
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(hostelStudents, () => true, studentDate),
      active: monthOverMonthChange(hostelStudents, (s) => s.status === 'Active', studentDate),
      inactive: monthOverMonthChange(hostelStudents, (s) => s.status === 'Inactive', studentDate),
      newAdmissions: monthOverMonthChange(hostelStudents, (s) => {
        const date = s.admissionDate ? new Date(s.admissionDate).getTime() : 0
        const thirtyDaysAgo = Date.now() - 30 * 86400000
        return date >= thirtyDaysAgo
      }, studentDate),
      checkedOut: monthOverMonthChange(hostelStudents, (s) => s.status === 'Checked Out', studentDate),
    }),
    [hostelStudents],
  )

  const filteredStudents = useMemo(() => {
    const query = filters.search.trim().toLowerCase()

    return hostelStudents.filter((student) => {
      const matchesSearch =
        !query ||
        student.fullName?.toLowerCase().includes(query) ||
        student.studentId?.toLowerCase().includes(query) ||
        student.email?.toLowerCase().includes(query) ||
        student.phone?.toLowerCase().includes(query)

      const matchesHostel = !filters.hostel || student.hostelName === filters.hostel
      const matchesRoom = !filters.room || student.roomNumber === filters.room
      const matchesStatus = !filters.status || student.status === filters.status
      const matchesFee = !filters.feeStatus || student.feeStatus === filters.feeStatus

      return matchesSearch && matchesHostel && matchesRoom && matchesStatus && matchesFee
    })
  }, [hostelStudents, filters])

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pagedStudents = filteredStudents.slice(pageStart, pageStart + PAGE_SIZE)

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Student Management
          </h1>
          <p className="mt-[10px] max-w-[560px] text-[13px] leading-[1.5] text-[#667085]">
            Manage student records, admissions, hostel assignments, and student information for{' '}
            {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <Link
          to={APP_ROUTES.studentNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
        >
          + Add Student
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Total Students" value={stats.total} change={metricChanges.total} icon="users" iconBg="#00265C" />
        <MetricCard title="Active Students" value={stats.active} change={metricChanges.active} icon="active" iconBg="#4CAF7A" />
        <MetricCard title="Inactive Students" value={stats.inactive} change={metricChanges.inactive} icon="inactive" iconBg="#FF9800" />
        <MetricCard title="New Admissions" value={stats.newAdmissions} change={metricChanges.newAdmissions} icon="admission" iconBg="#7894C8" />
        <MetricCard title="Checked Out" value={stats.checkedOut} change={metricChanges.checkedOut} icon="checkout" iconBg="#9783D2" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Students List</h2>
          <StudentFilters
            filters={filters}
            hostelOptions={filterOptions.hostels}
            roomOptions={filterOptions.rooms}
            onChange={(next) => {
              setFilters(next)
              setPage(1)
            }}
            onReset={() => {
              setFilters(DEFAULT_FILTERS)
              setPage(1)
            }}
          />
        </div>

        <StudentTable
          students={pagedStudents}
          totalCount={filteredStudents.length}
          page={currentPage}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
          onView={(student) => navigate(APP_ROUTES.studentDetails(student.id))}
          onEdit={(student) => navigate(APP_ROUTES.studentEdit(student.id))}
          onDelete={setDeleteTarget}
        />
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Student?"
        description={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.fullName} (${deleteTarget.studentId})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteStudent(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
