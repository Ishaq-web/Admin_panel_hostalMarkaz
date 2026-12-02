import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../data/settings'
import { changePassword, updateAuthUserProfile } from '../services/authService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

function Field({ label, error, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">{label}</label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_SETTINGS }
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export default function Settings() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [form, setForm] = useState(() => loadSettings())
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)
  const [logoutOpen, setLogoutOpen] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleProfileImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, profilePicture: 'Select an image file' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => update('profilePicture', String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  const saveProfile = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Name is required'
    if (!form.email.trim()) nextErrors.email = 'Email is required'
    if (!form.phone.trim()) nextErrors.phone = 'Phone is required'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const payload = {
      ...form,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      hostelName: ADMIN_HOSTEL.name,
      hostelCity: ADMIN_HOSTEL.city,
    }
    const authResult = updateAuthUserProfile({
      name: form.fullName,
      email: form.email,
    })
    if (!authResult.ok && authResult.field) {
      setErrors({ [authResult.field]: authResult.error })
      return
    }

    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload))
    window.dispatchEvent(new CustomEvent('hostel-markaz-admin-settings-updated'))
    setForm(payload)
    setToast({ id: Date.now(), message: 'Profile settings saved', type: 'success' })
  }

  const savePassword = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.currentPassword) nextErrors.currentPassword = 'Current password is required'
    if (!form.newPassword || form.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters'
    }
    if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match'
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    const result = changePassword({
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    })
    if (!result.ok) {
      if (result.field) setErrors({ [result.field]: result.error })
      else setToast({ id: Date.now(), message: result.error || 'Unable to update password', type: 'error' })
      return
    }

    const payload = {
      ...form,
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload))
    setForm(payload)
    setToast({
      id: Date.now(),
      message: 'Password updated (demo credential store only — use backend hashing in production)',
      type: 'success',
    })
  }

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
          Settings
        </h1>
        <p className="mt-[10px] text-[13px] text-[#667085]">
          Manage your admin profile and notification preferences for {ADMIN_HOSTEL.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[16px] xl:grid-cols-[1.4fr_1fr]">
        <form
          onSubmit={saveProfile}
          className="rounded-[24px] bg-white px-[22px] py-[22px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
        >
          <h2 className="text-[18px] font-semibold text-[#121212]">Admin Profile</h2>
          <p className="mt-[6px] text-[13px] text-[#667085]">Update personal and contact information.</p>

          <div className="mt-[20px] flex items-center gap-[14px]">
            <span className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full bg-[#00265C] text-[16px] font-semibold text-white">
              {form.profilePicture ? (
                <img src={form.profilePicture} alt="" className="h-full w-full object-cover" />
              ) : (
                'AD'
              )}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleProfileImage}
              className="block text-[12px] text-[#667085] file:mr-[10px] file:rounded-full file:border-0 file:bg-[#F3F4F6] file:px-[14px] file:py-[8px] file:text-[12px] file:font-semibold file:text-[#344054]"
            />
          </div>
          {errors.profilePicture ? (
            <p className="mt-[6px] text-[12px] text-[#F04438]">{errors.profilePicture}</p>
          ) : null}

          <div className="mt-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Full Name" error={errors.fullName}>
              <input className={inputClass} value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
            </Field>
            <Field label="Role">
              <input className={`${inputClass} bg-[#F8F9FB]`} value={form.role} readOnly />
            </Field>
            <Field label="Email" error={errors.email}>
              <input className={inputClass} value={form.email} onChange={(e) => update('email', e.target.value)} />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            </Field>
            <Field label="Assigned Hostel">
              <input className={`${inputClass} bg-[#F8F9FB]`} value={ADMIN_HOSTEL.name} readOnly />
            </Field>
            <Field label="City">
              <input className={`${inputClass} bg-[#F8F9FB]`} value={ADMIN_HOSTEL.city} readOnly />
            </Field>
          </div>

          <button
            type="submit"
            className="mt-[20px] inline-flex h-[42px] items-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] hover:bg-[#001F4D]"
          >
            Save Profile
          </button>
        </form>

        <div className="space-y-[16px]">
          <form
            onSubmit={savePassword}
            className="rounded-[24px] bg-white px-[22px] py-[22px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
          >
            <h2 className="text-[18px] font-semibold text-[#121212]">Change Password</h2>
            <div className="mt-[18px] space-y-[14px]">
              <Field label="Current Password" error={errors.currentPassword}>
                <input type="password" className={inputClass} value={form.currentPassword} onChange={(e) => update('currentPassword', e.target.value)} />
              </Field>
              <Field label="New Password" error={errors.newPassword}>
                <input type="password" className={inputClass} value={form.newPassword} onChange={(e) => update('newPassword', e.target.value)} />
              </Field>
              <Field label="Confirm Password" error={errors.confirmPassword}>
                <input type="password" className={inputClass} value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} />
              </Field>
            </div>
            <button type="submit" className="mt-[18px] inline-flex h-[42px] items-center rounded-full border border-[#121212] px-[18px] text-[13px] font-semibold text-[#121212] hover:bg-[#F5F6F8]">
              Update Password
            </button>
          </form>

          <section className="rounded-[24px] bg-white px-[22px] py-[22px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <h2 className="text-[18px] font-semibold text-[#121212]">Notifications</h2>
            <div className="mt-[16px] space-y-[12px]">
              {[
                ['notifyPayments', 'Payment alerts'],
                ['notifyComplaints', 'Complaint updates'],
                ['notifyAdmissions', 'New admissions'],
                ['notifyOverdue', 'Overdue dues reminders'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EEF0F4] px-[14px] py-[12px]">
                  <span className="text-[13px] font-medium text-[#121212]">{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(form[key])}
                    onChange={(e) => {
                      const next = { ...form, [key]: e.target.checked }
                      setForm(next)
                      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next))
                    }}
                    className="h-[16px] w-[16px] accent-[#00265C]"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-[16px]">
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="inline-flex h-[42px] items-center rounded-full border border-[#F04438] px-[18px] text-[13px] font-semibold text-[#F04438] hover:bg-[#FDECEC]"
        >
          Logout
        </button>
      </div>

      <ConfirmModal
        open={logoutOpen}
        title="Logout?"
        description="You will be signed out of the Admin panel on this device."
        confirmLabel="Logout"
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          logout()
          navigate(APP_ROUTES.login, { replace: true })
        }}
      />

      <AppToast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}
