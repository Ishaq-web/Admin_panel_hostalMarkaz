import StatusBadge from './StatusBadge'

export default function DataTableCard({ title, columns, rows, filterFn }) {
  const visibleRows = filterFn ? rows.filter(filterFn) : rows

  return (
    <section className="rounded-[20px] bg-white px-[18px] pt-[18px] pb-[16px] font-syne shadow-[0_6px_20px_rgba(17,24,39,0.045)]">
      <h3 className="mb-[14px] text-[14px] font-semibold text-[#111827]">{title}</h3>

      <div
        className="mb-[10px] grid gap-2 px-[14px]"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {columns.map((column) => (
          <span
            key={column.key}
            className={`min-w-0 text-[11px] font-bold tracking-[-0.01em] text-[#667085] ${
              column.key === 'status' ? 'text-right' : ''
            }`}
          >
            {column.label}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-[10px]">
        {visibleRows.map((row, index) => (
          <div
            key={`${row[columns[0]?.key] || 'row'}-${index}`}
            className="grid items-center gap-2 rounded-[12px] border border-[#E8EAF0] px-[14px] py-[12px]"
            style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
          >
            {columns.map((column) => (
              <div
                key={column.key}
                className={`min-w-0 text-[12px] ${
                  column.key === 'status' ? 'flex justify-end' : 'text-[#121212]'
                }`}
              >
                {column.key === 'status' ? (
                  <StatusBadge status={row.status} />
                ) : (
                  <span
                    className={`block truncate ${
                      column.primary ? 'font-medium text-[#121212]' : 'text-[#121212]'
                    }`}
                  >
                    {row[column.key]}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}

        {visibleRows.length === 0 && (
          <div className="rounded-[12px] border border-dashed border-[#E8EAF0] px-[14px] py-[18px] text-center text-[12px] text-[#9AA1B2]">
            No results found
          </div>
        )}
      </div>
    </section>
  )
}
