import { useEffect, useState } from 'react'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import { ADMIN_HOSTEL, PAYMENT_METHODS, PAYMENT_STATUS_OPTIONS } from '../../constants/adminConfig'
import { EMPTY_PAYMENT_FORM } from '../../data/payments'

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

export default function PaymentForm({
  open = true,
  asPage = false,
  mode = 'add',
  initial = null,
  students = [],
  submitting = false,
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_PAYMENT_FORM)
  const [errors, setErrors] = useState({})
  const active = asPage || open

  useEffect(() => {
    if (!active) return
    setErrors({})
    if (mode === 'edit' && initial) {
      setForm({
        studentId: initial.studentId,
        amount: initial.amount,
        paymentDate: initial.paymentDate,
        method: initial.method,
        referenceId: initial.referenceId || '',
        status: initial.status,
        notes: initial.notes || '',
      })
    } else {
      setForm({
        ...EMPTY_PAYMENT_FORM,
        paymentDate: new Date().toISOString().slice(0, 10),
      })
    }
  }, [active, mode, initial])

  if (!active) return null

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const title = mode === 'edit' ? 'Edit Payment' : 'Add Payment'
  const description = `Record a hostel fee payment for ${ADMIN_HOSTEL.name}.`

  const body = (
    <>
      <PageBackHeader title={title} backTo={backTo} onBack={onCancel} />
      <p className="mt-[-8px] mb-[8px] text-[13px] text-[#667085]">{description}</p>
      <form
        className="mt-[20px] flex flex-col gap-[14px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (submitting) return
          const result = onSubmit(form)
          if (result && !result.ok) setErrors(result.errors || {})
        }}
      >
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
          <Field label="Student" error={errors.studentId}>
            <CustomSelect
              value={form.studentId}
              onChange={(v) => update('studentId', v)}
              options={students.map((s) => ({ value: s.id, label: `${s.fullName} (${s.studentId})` }))}
              size="lg"
              fullWidth
              searchable
              placeholder="Select student"
            />
          </Field>
          <Field label="Amount" error={errors.amount}>
            <input
              type="number"
              min="0"
              className={inputClass}
              value={form.amount}
              onChange={(e) => update('amount', e.target.value)}
            />
          </Field>
          <Field label="Payment Date" error={errors.paymentDate}>
            <input
              type="date"
              className={inputClass}
              value={form.paymentDate}
              onChange={(e) => update('paymentDate', e.target.value)}
            />
          </Field>
          <Field label="Method" error={errors.method}>
            <CustomSelect
              value={form.method}
              onChange={(v) => update('method', v)}
              options={PAYMENT_METHODS}
              size="lg"
              fullWidth
            />
          </Field>
          <Field label="Reference ID">
            <input
              className={inputClass}
              value={form.referenceId}
              onChange={(e) => update('referenceId', e.target.value)}
              placeholder="TRX-000"
            />
          </Field>
          <Field label="Status" error={errors.status}>
            <CustomSelect
              value={form.status}
              onChange={(v) => update('status', v)}
              options={PAYMENT_STATUS_OPTIONS}
              size="lg"
              fullWidth
            />
          </Field>
        </div>
        <Field label="Notes">
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            className="w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none focus:border-[#00265C]"
          />
        </Field>
        <div className="mt-[8px] grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold disabled:opacity-60"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Add Payment'}
          </button>
        </div>
      </form>
    </>
  )

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      {body}
    </div>
  )
}