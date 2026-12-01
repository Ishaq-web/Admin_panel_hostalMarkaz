import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  LogOut,
  BedDouble,
  Wallet,
  Receipt,
  MessageSquareWarning,
  Home,
} from 'lucide-react'

const iconMap = {
  users: Users,
  active: UserCheck,
  inactive: UserX,
  admission: UserPlus,
  checkout: LogOut,
  bed: BedDouble,
  wallet: Wallet,
  receipt: Receipt,
  message: MessageSquareWarning,
  home: Home,
}

function TrendUpIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M5 1.5L8.5 5.5H6.2V8.5H3.8V5.5H1.5L5 1.5Z" fill="currentColor" />
    </svg>
  )
}

export default function MetricCard({
  title,
  value,
  change = '+0%',
  icon = 'users',
  iconBg = '#00265C',
}) {
  const Icon = iconMap[icon] || Users

  return (
    <article className="relative flex min-h-[138px] flex-col overflow-hidden rounded-[24px] bg-white px-[20px] pt-[18px] pb-[16px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <p className="pt-[2px] text-[13px] leading-[1.2] font-medium text-[#121212]">
          {title}
        </p>
        <span
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-white"
          style={{ backgroundColor: iconBg }}
        >
          <Icon size={15} strokeWidth={2} />
        </span>
      </div>

      <div className="mt-[14px] flex items-start gap-[10px]">
        <p className="font-sans text-[30px] leading-none font-bold tracking-[-0.04em] text-[#121212]">
          {value}
        </p>

        <div className="flex flex-col items-start gap-[5px]">
          <span className="inline-flex items-center gap-[4px] rounded-full bg-[#EAF8F0] px-[8px] py-[3px] text-[11px] font-semibold text-[#12B76A]">
            <TrendUpIcon />
            {change}
          </span>
          <p className="text-[11px] leading-none text-[#98A2B3]">Vs. last month</p>
        </div>
      </div>
    </article>
  )
}
