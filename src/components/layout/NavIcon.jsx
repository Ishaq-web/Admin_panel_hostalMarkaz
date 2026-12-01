import {
  LayoutGrid,
  Users,
  BedDouble,
  Wallet,
  Receipt,
  MessageSquareWarning,
  BarChart3,
  Settings,
} from 'lucide-react'

const iconMap = {
  grid: LayoutGrid,
  users: Users,
  bed: BedDouble,
  wallet: Wallet,
  receipt: Receipt,
  message: MessageSquareWarning,
  chart: BarChart3,
  settings: Settings,
}

export default function NavIcon({ icon, size = 18 }) {
  const Icon = iconMap[icon] || LayoutGrid
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />
}
