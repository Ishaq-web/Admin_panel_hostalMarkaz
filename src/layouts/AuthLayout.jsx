import { Navigate, Outlet } from 'react-router-dom'
import BrandMark from '../components/layout/BrandMark'
import { APP_ROUTES } from '../constants/navigation'
import { useAuth } from '../context/AuthContext'

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] font-syne text-[14px] text-[#667085]">
        Loading...
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={APP_ROUTES.dashboard} replace />
  }

  return (
    <div className="relative min-h-svh overflow-x-hidden bg-[#F3F4F6]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,38,92,0.10),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.12),transparent_36%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(17,24,39,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(17,24,39,0.03)_1px,transparent_1px)] [background-size:28px_28px]"
      />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-[480px] flex-col justify-center px-[16px] py-[28px] sm:px-[20px] sm:py-[36px]">
        <div className="mb-[22px] flex justify-center sm:mb-[28px]">
          <BrandMark />
        </div>
        <Outlet />
      </div>
    </div>
  )
}
