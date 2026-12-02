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
  Clock,
  Loader2,
} from 'lucide-react'
import TrendBadge from './TrendBadge'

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
  clock: Clock,
  progress: Loader2,
}

export default function MetricCard({
  title,
  value,
  change = '+0%',
  icon = 'users',
  iconBg = '#00265C',
}) {
  const Icon = typeof icon === 'string' ? iconMap[icon] || Users : null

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
          {typeof icon === 'string' ? (
            <Icon size={16} strokeWidth={2} />
          ) : (
            icon
          )}
        </span>
      </div>

      <p className="mt-[14px] font-sans text-[30px] leading-none font-bold tracking-[-0.04em] text-[#121212]">
        {value}
      </p>
      <div className="mt-[10px]">
        <TrendBadge change={change} />
      </div>
    </article>
  )
}
