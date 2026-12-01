import { ChevronLeft, ChevronRight } from 'lucide-react'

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

export default function PaginationFooter({
  totalCount,
  page,
  pageSize,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const currentPage = Math.min(page, totalPages)
  const showingFrom = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const showingTo = Math.min(currentPage * pageSize, totalCount)
  const pageItems = getPageItems(currentPage, totalPages)

  return (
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
  )
}
