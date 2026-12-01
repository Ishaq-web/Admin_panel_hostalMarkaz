import {
  Users,
  BedDouble,
  Wallet,
  Receipt,
  MessageSquareWarning,
  Home,
  UserCheck,
  LogOut,
} from 'lucide-react'

const lucideIconMap = {
  users: Users,
  bed: BedDouble,
  wallet: Wallet,
  receipt: Receipt,
  message: MessageSquareWarning,
  home: Home,
  active: UserCheck,
  checkout: LogOut,
}

function MiniBars({ bars, color }) {
  const max = Math.max(...bars)

  return (
    <div className="flex h-[34px] items-end gap-[3.5px]">
      {bars.map((value, index) => (
        <span
          key={index}
          className="w-[6px] rounded-t-[3px]"
          style={{
            height: `${Math.max(10, (value / max) * 34)}px`,
            backgroundColor: color,
            opacity: 0.4 + (index / Math.max(bars.length - 1, 1)) * 0.6,
          }}
        />
      ))}
    </div>
  )
}

function TrendUpIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path
        d="M5 1.5L8.5 5.5H6.2V8.5H3.8V5.5H1.5L5 1.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function StatCard({
  title,
  value,
  change,
  icon,
  iconBg,
  bars,
  barColor,
}) {
  const LucideIcon = lucideIconMap[icon] || Users

  return (
    <article className="relative flex min-h-[148px] flex-col overflow-hidden rounded-[24px] bg-white px-[20px] pt-[18px] pb-[16px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-[2px] text-[13px] leading-[1.2] font-medium text-[#121212]">
          {title}
        </p>
        <span
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px]"
          style={{ backgroundColor: iconBg }}
        >
          <LucideIcon size={15} strokeWidth={2} className="text-white" />
        </span>
      </div>

      <p className="mt-[14px] font-sans text-[30px] leading-none font-bold tracking-[-0.04em] text-[#121212]">
        {value}
      </p>

      <div className="mt-auto flex items-end justify-between gap-3 pt-[16px]">
        <div className="flex flex-col items-start gap-[5px]">
          <span className="inline-flex items-center gap-[4px] rounded-full bg-[#EAF8F0] px-[8px] py-[3px] text-[11px] font-semibold text-[#12B76A]">
            <TrendUpIcon />
            {change}
          </span>
          <p className="text-[11px] leading-none text-[#98A2B3]">Vs. last month</p>
        </div>
        <MiniBars bars={bars} color={barColor} />
      </div>
    </article>
  )
}
