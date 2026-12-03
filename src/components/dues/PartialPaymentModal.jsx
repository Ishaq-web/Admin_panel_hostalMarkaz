import { useEffect, useMemo, useState } from 'react'
import { formatCurrency } from '../../services/paymentService'

function InfoRow({ label, value, emphasize = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] text-[#667085]">{label}</span>
      <span
        className={`text-[13px] font-semibold ${
          emphasize ? 'text-[#00265C]' : 'text-[#121212]'
        }`}
      >
        {value}
      </span>
    </div>
  )
}

export default function PartialPaymentModal({
  open,
  student,
  submitting = false,
  onCancel,
  onConfirm,
}) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')

  const outstanding = Number(student?.remainingBalance || 0)
  const previouslyPaid = Number(student?.initialPayment || 0)

  useEffect(() => {
    if (!open || !student) return
    setAmount('')
    setError('')
  }, [open, student])

  const entered = useMemo(() => {
    const value = Number(amount)
    return Number.isFinite(value) ? value : NaN
  }, [amount])

  const remainingAfter = useMemo(() => {
    if (!Number.isFinite(entered) || entered <= 0) return outstanding
    return Math.max(0, outstanding - entered)
  }, [entered, outstanding])

  if (!open || !student) return null

  const validate = () => {
    if (amount === '' || amount === null || amount === undefined) {
      return 'Enter a payment amount'
    }
    if (!Number.isFinite(entered) || entered <= 0) {
      return 'Amount must be greater than zero'
    }
    if (entered > outstanding) {
      return 'Amount cannot exceed outstanding balance'
    }
    return ''
  }

  const handleConfirm = () => {
    const nextError = validate()
    if (nextError) {
      setError(nextError)
      return
    }
    onConfirm?.(entered)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partial-payment-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-[460px] rounded-[28px] bg-white px-[28px] pt-[28px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="partial-payment-title"
          className="text-center text-[22px] leading-tight font-bold tracking-[-0.02em] text-[#121212]"
        >
          Partial Payment
        </h2>
        <p className="mt-[10px] text-center text-[13px] leading-[1.5] text-[#667085]">
          Enter how much {student.fullName} is paying now.
        </p>

        <div className="mt-[18px] space-y-[12px] rounded-[20px] border border-[#EEF0F4] px-[16px] py-[14px]">
          <InfoRow label="Student" value={student.fullName} />
          <InfoRow label="Total outstanding dues" value={formatCurrency(outstanding)} />
          <InfoRow label="Amount paid previously" value={formatCurrency(previouslyPaid)} />
          <InfoRow
            label="Remaining after this payment"
            value={formatCurrency(remainingAfter)}
            emphasize
          />
        </div>

        <div className="mt-[16px]">
          <label className="mb-[8px] block text-[13px] font-semibold text-[#121212]">
            Partial payment amount
          </label>
          <input
            type="number"
            min="1"
            step="1"
            max={outstanding}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              setError('')
            }}
            placeholder="Enter amount"
            className={`h-[46px] w-full rounded-full border bg-white px-[18px] text-[13px] font-medium text-[#121212] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#00265C] ${
              error ? 'border-[#F04438]' : 'border-[#D0D5DD]'
            }`}
          />
          {error ? <p className="mt-[6px] text-[12px] text-[#F04438]">{error}</p> : null}
        </div>

        <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-full border border-[#121212] bg-white px-[16px] py-[12px] text-[13px] font-semibold text-[#121212] transition-colors hover:bg-[#F5F6F8] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D] disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </div>
  )
}
