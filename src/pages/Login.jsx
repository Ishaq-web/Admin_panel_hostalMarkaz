import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import PasswordField, { authInputClass } from '../components/auth/PasswordField'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { useAuth } from '../context/AuthContext'
import { isValidEmail } from '../services/authService'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated } = useAuth()
  const [email, setEmail] = useState('admin.sunrise@hostelmarkaz.com')
  const [password, setPassword] = useState('Admin@123')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (isAuthenticated) navigate(APP_ROUTES.dashboard, { replace: true })
  }, [isAuthenticated, navigate])

  useEffect(() => {
    const message = location.state?.message
    if (!message) return
    setToast({ id: Date.now(), message, type: 'success' })
    navigate(location.pathname, { replace: true, state: {} })
  }, [location.pathname, location.state, navigate])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const validate = () => {
    const next = {}
    if (!email.trim()) next.email = 'Email is required'
    else if (!isValidEmail(email)) next.email = 'Enter a valid email'
    if (!password) next.password = 'Password is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    window.setTimeout(() => {
      const result = login({ email, password, remember })
      setSubmitting(false)
      if (!result.ok) {
        if (result.field) setErrors({ [result.field]: result.error })
        else setFormError(result.error || 'Unable to log in')
        return
      }
      navigate(APP_ROUTES.dashboard, { replace: true })
    }, 280)
  }

  return (
    <>
      <section className="rounded-[28px] bg-white px-[22px] pt-[26px] pb-[24px] font-syne shadow-[0_16px_40px_rgba(16,24,40,0.08)] sm:px-[28px] sm:pt-[30px] sm:pb-[28px]">
        <div className="mb-[22px] text-center">
          <h1 className="text-[26px] leading-none font-bold tracking-[-0.03em] text-[#121212] sm:text-[28px]">
            Admin Login
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Sign in to manage {ADMIN_HOSTEL.name}. Accounts are created by Super Admin only.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-[14px]">
          <div>
            <label htmlFor="admin-login-email" className="mb-[8px] block text-[13px] font-semibold text-[#121212]">
              Email
            </label>
            <input
              id="admin-login-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors((prev) => ({ ...prev, email: '' }))
                setFormError('')
              }}
              placeholder="admin@hostelmarkaz.com"
              autoComplete="email"
              className={`${authInputClass} ${errors.email ? 'border-[#F04438]' : ''}`}
            />
            {errors.email ? <p className="mt-[6px] text-[12px] text-[#F04438]">{errors.email}</p> : null}
          </div>

          <PasswordField
            id="admin-login-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors((prev) => ({ ...prev, password: '' }))
              setFormError('')
            }}
            error={errors.password}
          />

          <div className="flex flex-wrap items-center justify-between gap-[10px] pt-[2px]">
            <label className="inline-flex cursor-pointer items-center gap-[8px] text-[12px] font-medium text-[#475467]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-[15px] w-[15px] rounded border-[#D0D5DD] accent-[#00265C]"
              />
              Remember me
            </label>
            <Link
              to={APP_ROUTES.forgotPassword}
              className="text-[12px] font-semibold text-[#00265C] transition-opacity hover:opacity-80"
            >
              Forgot password?
            </Link>
          </div>

          {formError ? (
            <p className="rounded-[12px] border border-[#F04438] bg-[#FDECEC] px-[12px] py-[10px] text-[12px] font-medium text-[#B42318]">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="mt-[6px] inline-flex h-[46px] w-full items-center justify-center rounded-full bg-[#00265C] text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-[18px] text-center text-[11px] text-[#98A2B3]">
          Demo only — not production-secure
        </p>
      </section>

      <AppToast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}
