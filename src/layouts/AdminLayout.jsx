import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import MobileNav from '../components/layout/MobileNav'
import BrandMark from '../components/layout/BrandMark'
import { APP_ROUTES } from '../constants/navigation'
import { useAuth } from '../context/AuthContext'
import { runDailyFeeReminders } from '../services/feeReminderService'

export default function AdminLayout() {
  const { isAuthenticated, loading, isAdmin } = useAuth()
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAuthenticated || !isAdmin()) return
    runDailyFeeReminders()
  }, [isAuthenticated, isAdmin])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] font-syne text-[14px] text-[#667085]">
        Loading...
      </div>
    )
  }

  if (!isAuthenticated || !isAdmin()) {
    return <Navigate to={APP_ROUTES.login} replace />
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      <div className="fixed top-[12px] left-[16px] z-50 hidden md:block">
        <BrandMark />
      </div>

      <Sidebar />

      <div className="min-h-screen md:ml-[80px]">
        <div className="fixed inset-x-0 top-0 z-40 bg-[#F3F4F6] md:hidden">
          <Header
            search={search}
            onSearchChange={setSearch}
            showMobileLogo
          />
          <MobileNav />
        </div>

        <div className="fixed top-0 right-0 left-0 z-40 hidden bg-[#F3F4F6] md:left-[80px] md:block">
          <Header search={search} onSearchChange={setSearch} />
        </div>

        <main className="overflow-x-hidden px-[16px] pt-[128px] pb-[28px] sm:px-[20px] md:px-[24px] md:pt-[84px] md:pb-[36px]">
          <Outlet context={{ search, setSearch }} />
        </main>
      </div>
    </div>
  )
}
