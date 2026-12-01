import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authInputClass } from '../components/auth/PasswordField'
import { APP_ROUTES } from '../constants/navigation'
import { isValidEmail, requestPasswordReset } from '../services/authService'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!email.trim()) {
      setError('Email is required')
      return
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email')
      return
    }

    setError('')
    setSubmitting(true)
    window.setTimeout(() => {
      const response = requestPasswordReset(email)
      setSubmitting(false)
      setResult(response)
      if (response.ok && response.demoToken) {
        navigate(`${APP_ROUTES.resetPassword}?token=${encodeURIComponent(response.demoToken)}`)
      }
    }, 280)
  }

  return (
    <section className="rounded-[28px] bg-white px-[22px] pt-[26px] pb-[24px] font-syne shadow-[0_16px_40px_rgba(16,24,40,0.08)] sm:px-[28px]">
      <div className="mb-[22px] text-center">
        <h1 className="text-[26px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
          Forgot Password
        </h1>
        <p className="mt-[10px] text-[13px] text-[#667085]">
          Enter your Admin email to receive a password reset link.
        </p>
      </div>

      {result?.ok && !result.demoToken ? (
        <div className="rounded-[16px] border border-[#EAF8F0] bg-[#EAF8F0] px-[16px] py-[14px] text-[13px] text-[#027A48]">
          {result.message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-[14px]">
          <div>
            <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              className={`${authInputClass} ${error ? 'border-[#F04438]' : ''}`}
              placeholder="admin@hostelmarkaz.com"
            />
            {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-[46px] w-full items-center justify-center rounded-full bg-[#00265C] text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D] disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}

      <p className="mt-[18px] text-center text-[13px]">
        <Link to={APP_ROUTES.login} className="font-semibold text-[#00265C]">
          Back to Login
        </Link>
      </p>
    </section>
  )
}
