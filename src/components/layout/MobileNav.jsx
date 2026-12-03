import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../constants/navigation'
import NavIcon from './NavIcon'

export default function MobileNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="border-t border-[#EEF0F4] px-[10px] pt-[6px] pb-[8px]"
    >
      <div className="-mx-[2px] flex items-center gap-[8px] overflow-x-auto overscroll-x-contain px-[2px] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/dashboard'}
            title={item.label}
            aria-label={item.label}
            className={({ isActive }) =>
              `group flex aspect-square h-[44px] w-[44px] shrink-0 grow-0 items-center justify-center rounded-full transition-colors ${
                isActive
                  ? 'bg-[#00265C] text-white shadow-[0_3px_10px_rgba(0,38,92,0.28)]'
                  : 'bg-[#FFFFFF] text-[#9AA1B2] shadow-[0_2px_6px_rgba(17,24,39,0.1)] hover:bg-[#00265C] hover:text-white'
              }`
            }
          >
            {({ isActive }) => <NavIcon icon={item.icon} isActive={isActive} size={16} />}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
