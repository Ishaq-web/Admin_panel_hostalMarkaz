import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { PAYMENTS_STORAGE_KEY, SEED_PAYMENTS } from '../data/payments'
import { STUDENTS_STORAGE_KEY, SEED_STUDENTS } from '../data/students'
import {
  calculateRemainingBalance,
  deriveFeeStatus,
  saveStudentsToStorage,
} from './studentService'

export function loadPaymentsFromStorage() {
  try {
    const raw = localStorage.getItem(PAYMENTS_STORAGE_KEY)
    if (!raw) return [...SEED_PAYMENTS]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_PAYMENTS]
  } catch {
    return [...SEED_PAYMENTS]
  }
}

export function savePaymentsToStorage(payments) {
  localStorage.setItem(PAYMENTS_STORAGE_KEY, JSON.stringify(payments))
  window.dispatchEvent(new CustomEvent(`${PAYMENTS_STORAGE_KEY}-updated`))
}

export function loadStudentsForAdmin() {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY)
    const list = raw ? JSON.parse(raw) : SEED_STUDENTS
    const arr = Array.isArray(list) ? list : SEED_STUDENTS
    return arr.filter(
      (s) => s.hostelId === ADMIN_HOSTEL.id || s.status === 'Checked Out',
    )
  } catch {
    return SEED_STUDENTS.filter((s) => s.hostelId === ADMIN_HOSTEL.id)
  }
}

export function generatePaymentCode(payments) {
  const numbers = payments
    .map((p) => {
      const match = String(p.paymentCode || '').match(/HM-PAY-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-PAY-${String(next).padStart(3, '0')}`
}

export function validatePaymentForm(form) {
  const errors = {}
  if (!form.studentId) errors.studentId = 'Student is required'
  if (form.amount === '' || Number(form.amount) <= 0) errors.amount = 'Enter a valid amount'
  if (!form.paymentDate) errors.paymentDate = 'Payment date is required'
  if (!form.method) errors.method = 'Payment method is required'
  if (!form.status) errors.status = 'Status is required'
  return errors
}

export function normalizePaymentPayload(form, { existing = null, payments = [], student = null } = {}) {
  const now = new Date().toISOString()
  return {
    id: existing?.id || `pay-${Date.now()}`,
    paymentCode: existing?.paymentCode || generatePaymentCode(payments),
    studentId: form.studentId,
    studentName: student?.fullName || existing?.studentName || '',
    studentCode: student?.studentId || existing?.studentCode || '',
    roomNumber: student?.roomNumber || existing?.roomNumber || '',
    hostelId: ADMIN_HOSTEL.id,
    amount: Number(form.amount) || 0,
    paymentDate: form.paymentDate,
    method: form.method,
    referenceId: form.referenceId?.trim() || '',
    status: form.status,
    notes: form.notes?.trim() || '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function applyPaymentToStudent(studentId, amount, status) {
  if (status !== 'Paid') return
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY)
    const list = raw ? JSON.parse(raw) : [...SEED_STUDENTS]
    if (!Array.isArray(list)) return
    const next = list.map((student) => {
      if (student.id !== studentId) return student
      const paid = Number(student.initialPayment || 0) + Number(amount || 0)
      const remaining = calculateRemainingBalance(
        student.monthlyFee,
        student.securityDeposit,
        paid,
      )
      return {
        ...student,
        initialPayment: paid,
        remainingBalance: remaining,
        feeStatus: deriveFeeStatus({
          remainingBalance: remaining,
          paymentDueDate: student.paymentDueDate,
          initialPayment: paid,
        }),
        updatedAt: new Date().toISOString(),
      }
    })
    saveStudentsToStorage(next)
  } catch {
    // ignore sync errors for now
  }
}

/** Undo a applied Paid payment, or apply an edit (reverse old, apply new). */
export function reconcilePaymentChange(before, after = null) {
  if (before?.status === 'Paid') {
    applyPaymentToStudent(before.studentId, -Number(before.amount || 0), 'Paid')
  }
  if (after?.status === 'Paid') {
    applyPaymentToStudent(after.studentId, Number(after.amount || 0), 'Paid')
  }
}

export function getPaymentStats(payments) {
  const paid = payments.filter((p) => p.status === 'Paid')
  const pending = payments.filter((p) => p.status === 'Pending')
  const totalAmount = paid.reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const pendingAmount = pending.reduce((sum, p) => sum + Number(p.amount || 0), 0)
  return {
    total: payments.length,
    paid: paid.length,
    pending: pending.length,
    failed: payments.filter((p) => p.status === 'Failed').length,
    totalAmount,
    pendingAmount,
  }
}

export function getMonthlyIncomeBars(payments) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const now = new Date()
  const bars = []
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const month = months[d.getMonth()]
    const value =
      payments
        .filter((p) => {
          if (p.status !== 'Paid' || !p.paymentDate) return false
          const pd = new Date(p.paymentDate)
          return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear()
        })
        .reduce((sum, p) => sum + Number(p.amount || 0), 0) / 1000
    bars.push({ month, value: Number(value.toFixed(1)), active: i === 0 })
  }
  return bars
}

export function formatCurrency(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
