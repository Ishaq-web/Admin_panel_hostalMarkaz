import { isNegativeChange } from '../../utils/stats'

function TrendIcon({ down = false }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
      className={down ? 'rotate-180' : ''}
    >
      <path d="M5 1.5L8.5 5.5H6.2V8.5H3.8V5.5H1.5L5 1.5Z" fill="currentColor" />
    </svg>
  )
}

export default function TrendBadge({ change = '+00%', label = 'Vs. last month' }) {
  const negative = isNegativeChange(change)

  return (
    <div className="flex flex-col items-start gap-[5px]">
      <span
        className={`inline-flex items-center gap-[4px] rounded-full px-[8px] py-[3px] text-[11px] font-semibold ${
          negative ? 'bg-[#FDECEC] text-[#F04438]' : 'bg-[#EAF8F0] text-[#12B76A]'
        }`}
      >
        <TrendIcon down={negative} />
        {change}
      </span>
      <p className="text-[11px] leading-none text-[#98A2B3]">{label}</p>
    </div>
  )
}