export default function BrandMark({ className = '', compact = false }) {
  return (
    <div className={`flex items-center gap-[8px] ${className}`}>
      <span
        className={`flex shrink-0 items-center justify-center rounded-[10px] bg-[#00265C] font-syne font-bold text-white ${
          compact ? 'h-[28px] w-[28px] text-[11px]' : 'h-[40px] w-[40px] text-[14px]'
        }`}
      >
        HM
      </span>
      <div className={compact ? 'min-w-0' : ''}>
        <p
          className={`font-syne font-bold tracking-[-0.03em] text-[#121212] ${
            compact ? 'text-[13px] leading-tight' : 'text-[16px] leading-none'
          }`}
        >
          Hostel Markaz
        </p>
        {!compact ? (
          <p className="mt-[2px] text-[11px] text-[#8B92A5]">Admin Panel</p>
        ) : null}
      </div>
    </div>
  )
}
