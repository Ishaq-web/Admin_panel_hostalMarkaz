import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import { formatDate, getStudentInitials } from '../../services/studentService'

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const items = [1]
  if (currentPage > 3) items.push('...')

  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)
  for (let page = start; page <= end; page += 1) {
    items.push(page)
  }

  if (currentPage < totalPages - 2) items.push('...')
  items.push(totalPages)
  return items
}

function Avatar({ student }) {
  if (student.profilePicture) {
    return (
      <img
        src={student.profilePicture}
        alt=""
        className="h-[32px] w-[32px] rounded-full object-cover"
      />
    )
  }

  return (
    <span className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[#00265C] text-[11px] font-semibold text-white">
      {getStudentInitials(student.fullName)}
    </span>
  )
}

export default function StudentTable({
  students,
  totalCount,
  page,
  pageSize,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const currentPage = Math.min(page, totalPages)
  const showingFrom = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const showingTo = Math.min(currentPage * pageSize, totalCount)
  const pageItems = getPageItems(currentPage, totalPages)
  const gridCols =
    'grid min-w-[1100px] grid-cols-[0.9fr_1.5fr_1.35fr_1fr_1.1fr_0.7fr_0.95fr_0.75fr_0.75fr_1fr] gap-x-3'

  return (
    <section className="overflow-hidden rounded-[24px] bg-white font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
        <div className={`${gridCols} mb-[10px] hidden px-[16px] md:grid`}>
          {[
            'ID',
            'Student',
            'Email',
            'Phone',
            'Hostel',
            'Room',
            'Admission',
            'Fee',
            'Status',
            'Action',
          ].map((label) => (
            <span
              key={label}
              className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${
                label === 'Action' ? 'text-right' : ''
              }`}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="flex min-w-[1100px] flex-col gap-[10px]">
          {students.map((student) => (
            <div
              key={student.id}
              className={`${gridCols} items-center rounded-[14px] border border-[#E8EAF0] bg-transparent px-[16px] py-[14px]`}
            >
              <span className="min-w-0 truncate font-sans text-[13px] font-medium text-[#121212]">
                {student.studentId}
              </span>

              <div className="flex min-w-0 items-center gap-[10px]">
                <Avatar student={student} />
                <span className="truncate text-[13px] font-medium text-[#121212]">
                  {student.fullName}
                </span>
              </div>

              <span className="min-w-0 truncate text-[13px] text-[#121212]">{student.email}</span>
              <span className="min-w-0 truncate text-[13px] text-[#121212]">{student.phone}</span>
              <span className="min-w-0 truncate text-[13px] text-[#121212]">
                {student.hostelName || '—'}
              </span>
              <span className="min-w-0 truncate text-[13px] text-[#121212]">{student.roomNumber || '—'}</span>
              <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">
                {formatDate(student.admissionDate)}
              </span>
              <div className="min-w-0 justify-self-start">
                <StatusBadge status={student.feeStatus} />
              </div>
              <div className="min-w-0 justify-self-start">
                <StatusBadge status={student.status} />
              </div>

              <div className="flex min-w-0 items-center justify-end gap-[8px]">
                <button
                  type="button"
                  title="View"
                  aria-label={`View ${student.studentId}`}
                  onClick={() => onView?.(student)}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] transition-colors hover:border-[#00265C] hover:text-[#00265C]"
                >
                  <Eye size={15} strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Edit"
                  aria-label={`Edit ${student.studentId}`}
                  onClick={() => onEdit?.(student)}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] transition-colors hover:border-[#00265C] hover:text-[#00265C]"
                >
                  <Pencil size={15} strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  title="Delete"
                  aria-label={`Delete ${student.studentId}`}
                  onClick={() => onDelete?.(student)}
                  className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] transition-colors hover:border-[#F04438] hover:text-[#F04438]"
                >
                  <Trash2 size={15} strokeWidth={1.8} />
                </button>
              </div>
            </div>
          ))}

          {students.length === 0 && (
            <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">
              No students found
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#EEF0F4] px-[22px] py-[16px] sm:flex-row sm:items-center sm:justify-between">
        <p className="font-sans text-[13px] text-[#667085]">
          Showing {showingFrom} - {showingTo} of {totalCount}
        </p>

        <div className="flex items-center gap-[6px]">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[#E6EAF0] text-[#667085] disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          {pageItems.map((item, index) =>
            item === '...' ? (
              <span key={`ellipsis-${index}`} className="px-[4px] text-[13px] text-[#667085]">
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`flex h-[34px] min-w-[34px] items-center justify-center rounded-[8px] px-[8px] font-sans text-[13px] font-semibold transition-colors ${
                  item === currentPage
                    ? 'bg-[#00265C] text-white'
                    : 'border border-[#E6EAF0] bg-white text-[#667085] hover:border-[#00265C]'
                }`}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[#E6EAF0] text-[#667085] disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}
