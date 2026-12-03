import { useEffect, useState } from 'react'
import AppToast from '../components/common/AppToast'
import PageBackHeader from '../components/common/PageBackHeader'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../data/settings'

const CONTACT_STORAGE_KEY = 'hostel-markaz-admin-super-admin-contact'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

const textareaClass =
  'w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

function readSender() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export default function ContactSuperAdmin() {
  const sender = readSender()
  const [form, setForm] = useState({
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.subject.trim()) nextErrors.subject = 'Subject is required'
    if (!form.message.trim()) nextErrors.message = 'Message is required'
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    try {
      const existing = (() => {
        try {
          const raw = localStorage.getItem(CONTACT_STORAGE_KEY)
          const parsed = raw ? JSON.parse(raw) : []
          return Array.isArray(parsed) ? parsed : []
        } catch {
          return []
        }
      })()

      const payload = {
        id: `contact-${Date.now()}`,
        subject: form.subject.trim(),
        message: form.message.trim(),
        hostelId: ADMIN_HOSTEL.id,
        hostelName: ADMIN_HOSTEL.name,
        senderName: sender.fullName,
        senderEmail: sender.email,
        senderPhone: sender.phone,
        createdAt: new Date().toISOString(),
        status: 'Pending',
      }

      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify([payload, ...existing]))
      setForm({ subject: '', message: '' })
      setToast({ id: Date.now(), message: 'Message sent to Super Admin', type: 'success' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
        <PageBackHeader title="Contact Super Admin" backTo={APP_ROUTES.dashboard} />
        <p className="-mt-[8px] mb-[18px] text-[13px] text-[#667085]">
          Send a support request to the Super Admin for {ADMIN_HOSTEL.name}.
        </p>

        <form className="flex max-w-[640px] flex-col gap-[14px]" onSubmit={handleSubmit}>
          <div>
            <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">From</label>
            <input
              className={inputClass}
              value={`${sender.fullName} · ${sender.email}`}
              disabled
            />
          </div>
          <div>
            <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">
              Subject
            </label>
            <input
              className={`${inputClass} ${errors.subject ? 'border-[#F04438]' : ''}`}
              value={form.subject}
              onChange={(e) => update('subject', e.target.value)}
              placeholder="Brief subject"
            />
            {errors.subject ? (
              <p className="mt-[6px] text-[12px] text-[#F04438]">{errors.subject}</p>
            ) : null}
          </div>
          <div>
            <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">
              Message
            </label>
            <textarea
              rows={5}
              className={`${textareaClass} ${errors.message ? 'border-[#F04438]' : ''}`}
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              placeholder="Describe your request..."
            />
            {errors.message ? (
              <p className="mt-[6px] text-[12px] text-[#F04438]">{errors.message}</p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-[4px] inline-flex h-[46px] w-full items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D] disabled:opacity-60 sm:w-auto"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>

      <AppToast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}
