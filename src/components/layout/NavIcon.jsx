import {
  LayoutGrid,
  Users,
  BedDouble,
  Wallet,
  Receipt,
  MessageSquareWarning,
  MessageCircle,
  BarChart3,
  Settings,
  UserRoundCog,
  CreditCard,
  Bell,
} from 'lucide-react'

const iconMap = {
  grid: LayoutGrid,
  users: Users,
  staff: UserRoundCog,
  bed: BedDouble,
  wallet: Wallet,
  expenses: CreditCard,
  receipt: Receipt,
  bell: Bell,
  message: MessageSquareWarning,
  contact: MessageCircle,
  chart: BarChart3,
  settings: Settings,
}

export default function NavIcon({ icon, isActive = false, size = 18 }) {
  const Icon = iconMap[icon] || LayoutGrid
  return (
    <Icon
      size={size}
      strokeWidth={1.8}
      aria-hidden="true"
      className={`transition-colors ${
        isActive ? 'text-white' : 'text-[#121212] group-hover:text-white'
      }`}
    />
  )
}
