import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../constants/navigation'
import NavIcon from './NavIcon'

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 z-30 hidden h-screen w-[80px] flex-col items-center bg-[#F3F4F6] px-[12px] pt-[92px] pb-[16px] md:flex">
      <nav className="flex w-full flex-col items-center gap-[6px] py-[6px]">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/dashboard'}
            title={item.label}
            aria-label={item.label}
            className={({ isActive }) =>
              `group flex aspect-square h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full transition-colors ${
                isActive
                  ? 'bg-[#00265C] text-white shadow-[0_3px_10px_rgba(0,38,92,0.28)]'
                  : 'bg-[#FFFFFF] text-[#9AA1B2] shadow-[0_2px_6px_rgba(17,24,39,0.1)] hover:bg-[#00265C] hover:text-white'
              }`
            }
          >
            {({ isActive }) => <NavIcon icon={item.icon} isActive={isActive} size={16} />}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
