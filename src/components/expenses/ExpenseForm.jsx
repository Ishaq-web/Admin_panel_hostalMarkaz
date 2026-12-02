import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CustomSelect from '../common/CustomSelect'
import PageBackHeader from '../common/PageBackHeader'
import { ADMIN_HOSTEL } from '../../constants/adminConfig'
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  EXPENSE_PAYMENT_STATUS,
} from '../../constants/expenseConfig'
import { APP_ROUTES } from '../../constants/navigation'
import { EMPTY_EXPENSE_FORM } from '../../data/expenses'
import { expenseToFormValues } from '../../services/expenseService'

const inputClass =
  'h-[46px] w-full rounded-full border border-[#D0D5DD] bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none placeholder:text-[#98A2B3] focus:border-[#00265C]'

const textareaClass =
  'w-full resize-none rounded-[16px] border border-[#D0D5DD] px-[16px] py-[14px] text-[13px] outline-none focus:border-[#00265C]'

function Field({ label, error, optional, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-[8px] flex items-center gap-[6px] text-[13px] font-semibold text-[#121212]">
        {label}
        {optional ? <span className="text-[11px] font-medium text-[#98A2B3]">(optional)</span> : null}
      </label>
      {children}
      {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
    </div>
  )
}

function SectionTitle({ children }) {
  return <h3 className="mb-[14px] text-[13px] font-semibold text-[#00265C]">{children}</h3>
}

export default function ExpenseForm({
  open = true,
  asPage = true,
  mode = 'add',
  initial = null,
  submitting = false,
  addedBy = 'Admin User',
  backTo,
  onCancel,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_EXPENSE_FORM)
  const [errors, setErrors] = useState({})
  const active = asPage || open

  useEffect(() => {
    if (!active) return
    setErrors({})
    if (mode === 'edit' && initial) {
      setForm(expenseToFormValues(initial))
    } else {
      setForm({
        ...EMPTY_EXPENSE_FORM,
        expenseDate: new Date().toISOString().slice(0, 10),
      })
    }
  }, [active, mode, initial])

  if (!active) return null

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const onReceiptChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, receiptDataUrl: 'File must be under 2MB' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => update('receiptDataUrl', String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  const title = mode === 'edit' ? 'Edit Expense' : 'Add Expense'
  const description = `Record an expense for ${ADMIN_HOSTEL.name}. Approval status is managed separately.`

  return (
    <div className="rounded-[24px] bg-white px-[24px] pt-[22px] pb-[24px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)] sm:px-[28px]">
      <PageBackHeader title={title} backTo={backTo} onBack={onCancel} />
      <nav
        aria-label="Breadcrumb"
        className="-mt-[10px] mb-[10px] flex flex-wrap items-center gap-[6px] text-[12px] text-[#98A2B3]"
      >
        <Link to={APP_ROUTES.dashboard} className="hover:text-[#00265C]">
          Dashboard
        </Link>
        <span>/</span>
        <Link to={backTo || APP_ROUTES.expenses} className="hover:text-[#00265C]">
          Expenses
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#667085]">
          {mode === 'edit' ? 'Edit Expense' : 'Add Expense'}
        </span>
      </nav>
      <p className="mb-[8px] text-[13px] text-[#667085]">{description}</p>

      <form
        className="mt-[18px] flex flex-col gap-[18px]"
        onSubmit={(e) => {
          e.preventDefault()
          if (submitting) return
          const result = onSubmit?.(form)
          if (result && !result.ok) setErrors(result.errors || {})
        }}
      >
        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Basic Details</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Expense ID">
              <input className={inputClass} value={initial?.expenseCode || 'Auto-generated on save'} disabled />
            </Field>
            <Field label="Expense Title" error={errors.title}>
              <input className={inputClass} value={form.title} onChange={(e) => update('title', e.target.value)} />
            </Field>
            <Field label="Expense Category" error={errors.category}>
              <CustomSelect
                value={form.category}
                onChange={(v) => {
                  update('category', v)
                  if (v !== 'Other') update('customCategory', '')
                }}
                options={EXPENSE_CATEGORIES}
                size="lg"
                fullWidth
              />
            </Field>
            {form.category === 'Other' ? (
              <Field label="Custom Category" error={errors.customCategory}>
                <input className={inputClass} value={form.customCategory} onChange={(e) => update('customCategory', e.target.value)} />
              </Field>
            ) : null}
            <Field label="Expense Amount" error={errors.amount}>
              <input type="number" min="0" className={inputClass} value={form.amount} onChange={(e) => update('amount', e.target.value)} />
            </Field>
            <Field label="Expense Date" error={errors.expenseDate}>
              <input type="date" className={inputClass} value={form.expenseDate} onChange={(e) => update('expenseDate', e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description" optional>
                <textarea rows={3} className={textareaClass} value={form.description} onChange={(e) => update('description', e.target.value)} />
              </Field>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Payment Details</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Payment Method" error={errors.paymentMethod}>
              <CustomSelect value={form.paymentMethod} onChange={(v) => update('paymentMethod', v)} options={EXPENSE_PAYMENT_METHODS} size="lg" fullWidth />
            </Field>
            <Field label="Payment Status" error={errors.paymentStatus}>
              <CustomSelect value={form.paymentStatus} onChange={(v) => update('paymentStatus', v)} options={EXPENSE_PAYMENT_STATUS} size="lg" fullWidth />
            </Field>
          </div>
        </div>

        <div className="rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
          <SectionTitle>Additional Information</SectionTitle>
          <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-2">
            <Field label="Paid To / Vendor Name" optional>
              <input className={inputClass} value={form.vendorName} onChange={(e) => update('vendorName', e.target.value)} />
            </Field>
            <Field label="Reference Number" optional>
              <input className={inputClass} value={form.referenceNumber} onChange={(e) => update('referenceNumber', e.target.value)} />
            </Field>
            <Field label="Added By">
              <input className={inputClass} value={mode === 'edit' ? initial?.addedBy || addedBy : addedBy} disabled />
            </Field>
            <Field label="Receipt / Invoice" optional error={errors.receiptDataUrl}>
              <input type="file" accept="image/*,.pdf" onChange={onReceiptChange} className="block w-full text-[12px] text-[#667085]" />
              {form.receiptDataUrl ? (
                <p className="mt-[6px] text-[12px] text-[#12B76A]">Attachment ready</p>
              ) : null}
            </Field>
            <div className="sm:col-span-2">
              <Field label="Notes" optional>
                <textarea rows={3} className={textareaClass} value={form.notes} onChange={(e) => update('notes', e.target.value)} />
              </Field>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] disabled:opacity-60"
          >
            {submitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Save Expense'}
          </button>
        </div>
      </form>
    </div>
  )
}
