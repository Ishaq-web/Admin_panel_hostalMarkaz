import { useMemo, useState } from 'react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import MetricCard from '../components/common/MetricCard'
import StudentDetails from '../components/students/StudentDetails'
import StudentFilters from '../components/students/StudentFilters'
import StudentForm from '../components/students/StudentForm'
import StudentTable from '../components/students/StudentTable'
import { useStudents } from '../hooks/useStudents'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import {
  getAdminHostelStudents,
  getFilterOptions,
  getStudentStats,
} from '../services/studentService'

const DEFAULT_FILTERS = {
  search: '',
  hostel: '',
  room: '',
  status: '',
  feeStatus: '',
}

const PAGE_SIZE = 8

export default function Students() {
  const {
    students,
    toast,
    submitting,
    clearToast,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useStudents()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [editingStudent, setEditingStudent] = useState(null)
  const [viewStudent, setViewStudent] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const hostelStudents = useMemo(() => getAdminHostelStudents(students), [students])
  const stats = useMemo(() => getStudentStats(hostelStudents), [hostelStudents])
  const filterOptions = useMemo(() => getFilterOptions(hostelStudents), [hostelStudents])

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

  const handleFilterChange = (next) => {
    setFilters(next)
    setPage(1)
  }

  const openAdd = () => {
    setFormMode('add')
    setEditingStudent(null)
    setFormOpen(true)
  }

  const openEdit = (student) => {
    setViewStudent(null)
    setFormMode('edit')
    setEditingStudent(student)
    setFormOpen(true)
  }

  const handleFormSubmit = (form) => {
    if (formMode === 'edit' && editingStudent) {
      const result = updateStudent(editingStudent.id, form)
      if (result.ok) {
        setFormOpen(false)
        setEditingStudent(null)
      }
      return result
    }

    const result = addStudent(form)
    if (result.ok) {
      setFormOpen(false)
      setPage(1)
    }
    return result
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteStudent(deleteTarget.id)
    setDeleteTarget(null)
    if (viewStudent?.id === deleteTarget.id) setViewStudent(null)
  }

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
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
        >
          + Add Student
        </button>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          title="Total Students"
          value={stats.total}
          change="+12%"
          icon="users"
          iconBg="#00265C"
        />
        <MetricCard
          title="Active Students"
          value={stats.active}
          change="+08%"
          icon="active"
          iconBg="#4CAF7A"
        />
        <MetricCard
          title="Inactive Students"
          value={stats.inactive}
          change="+04%"
          icon="inactive"
          iconBg="#FF9800"
        />
        <MetricCard
          title="New Admissions"
          value={stats.newAdmissions}
          change="+14%"
          icon="admission"
          iconBg="#7894C8"
        />
        <MetricCard
          title="Checked Out"
          value={stats.checkedOut}
          change="+03%"
          icon="checkout"
          iconBg="#9783D2"
        />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">
            Students List
          </h2>

          <StudentFilters
            filters={filters}
            hostelOptions={filterOptions.hostels}
            roomOptions={filterOptions.rooms}
            onChange={handleFilterChange}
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
          onView={setViewStudent}
          onEdit={openEdit}
          onDelete={setDeleteTarget}
        />
      </div>

      <StudentForm
        open={formOpen}
        mode={formMode}
        initialStudent={editingStudent}
        students={students}
        submitting={submitting}
        onCancel={() => {
          if (submitting) return
          setFormOpen(false)
          setEditingStudent(null)
        }}
        onSubmit={handleFormSubmit}
      />

      <StudentDetails
        open={Boolean(viewStudent)}
        student={viewStudent}
        onClose={() => setViewStudent(null)}
        onEdit={openEdit}
      />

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
        onConfirm={confirmDelete}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
