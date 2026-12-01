import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import BrandMark from './BrandMark'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../../data/settings'

function readSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export default function Header({ search, onSearchChange, showMobileLogo = false }) {
  const [profile, setProfile] = useState(readSettings)

  useEffect(() => {
    const sync = () => setProfile(readSettings())
    window.addEventListener('hostel-markaz-admin-settings-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hostel-markaz-admin-settings-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const initials = String(profile.fullName || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
    <header
      className={`flex items-center justify-end gap-[10px] bg-[#F3F4F6] ${
        showMobileLogo
          ? 'h-[56px] px-[12px]'
          : 'h-[78px] gap-[14px] px-[24px]'
      }`}
    >
      {showMobileLogo ? (
        <div className="mr-auto min-w-0">
          <BrandMark compact />
        </div>
      ) : null}

      <label
        className={`relative block min-w-0 ${
          showMobileLogo ? 'w-full max-w-[140px] sm:max-w-[180px]' : 'w-[240px] max-w-[36vw]'
        }`}
      >
        <Search
          size={15}
          className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[#9AA1B2]"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search"
          className={`w-full rounded-full border-0 bg-white pr-[16px] pl-[40px] font-syne text-[13px] text-[#121212] shadow-[0_2px_10px_rgba(17,24,39,0.05)] outline-none placeholder:text-[#9AA1B2] focus:ring-2 focus:ring-[#1A2340]/15 ${
            showMobileLogo ? 'h-[38px]' : 'h-[42px]'
          }`}
        />
      </label>

      <div
        className={`flex items-center gap-[8px] rounded-full bg-white py-[4px] pr-[14px] pl-[4px] shadow-[0_2px_10px_rgba(17,24,39,0.05)] ${
          showMobileLogo ? 'h-[38px] pr-[8px] sm:pr-[14px]' : 'h-[42px]'
        }`}
      >
        {profile.profilePicture ? (
          <img
            src={profile.profilePicture}
            alt=""
            className={`rounded-full object-cover ${
              showMobileLogo ? 'h-[30px] w-[30px]' : 'h-[35px] w-[35px]'
            }`}
          />
        ) : (
          <span
            className={`flex items-center justify-center rounded-full bg-[#00265C] font-syne text-[11px] font-semibold text-white ${
              showMobileLogo ? 'h-[30px] w-[30px]' : 'h-[35px] w-[35px]'
            }`}
          >
            {initials || 'AD'}
          </span>
        )}
        <div
          className={`pr-[2px] font-syne leading-[1.15] ${
            showMobileLogo ? 'hidden min-[420px]:block' : ''
          }`}
        >
          <p className="text-[13px] font-semibold text-[#121212]">{profile.fullName}</p>
          <p className="text-[10px] text-[#8B92A5]">{profile.role}</p>
        </div>
      </div>
    </header>
  )
}
