import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { EXPENSES_STORAGE_KEY, SEED_EXPENSES } from '../data/expenses'

export function loadExpensesFromStorage() {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY)
    if (!raw) return [...SEED_EXPENSES]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_EXPENSES]
  } catch {
    return [...SEED_EXPENSES]
  }
}

export function saveExpensesToStorage(expenses) {
  localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses))
  window.dispatchEvent(new CustomEvent(`${EXPENSES_STORAGE_KEY}-updated`))
}

export function generateExpenseCode(expenses = []) {
  const numbers = expenses
    .map((e) => {
      const match = String(e.expenseCode || '').match(/HM-EXP-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-EXP-${String(next).padStart(3, '0')}`
}

export function formatCurrency(value) {
  const amount = Number(value || 0)
  return `Rs ${amount.toLocaleString('en-PK')}`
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

export function resolveCategory(expense) {
  if (expense?.category === 'Other' && expense.customCategory) return expense.customCategory
  return expense?.category || '—'
}

export function validateExpenseForm(form) {
  const errors = {}
  if (!String(form.title || '').trim()) errors.title = 'Expense title is required'
  if (!form.category) errors.category = 'Category is required'
  if (form.category === 'Other' && !String(form.customCategory || '').trim()) {
    errors.customCategory = 'Custom category is required'
  }
  if (form.amount === '' || Number(form.amount) <= 0) errors.amount = 'Enter a valid amount'
  if (!form.expenseDate) errors.expenseDate = 'Expense date is required'
  if (!form.paymentMethod) errors.paymentMethod = 'Payment method is required'
  if (!form.paymentStatus) errors.paymentStatus = 'Payment status is required'
  return errors
}

export function expenseToFormValues(expense) {
  if (!expense) return null
  return {
    title: expense.title || '',
    category: expense.category || 'Maintenance',
    customCategory: expense.customCategory || '',
    description: expense.description || '',
    amount: expense.amount ?? '',
    expenseDate: expense.expenseDate || '',
    paymentMethod: expense.paymentMethod || 'Cash',
    paymentStatus: expense.paymentStatus || 'Pending',
    vendorName: expense.vendorName || '',
    referenceNumber: expense.referenceNumber || '',
    receiptDataUrl: expense.receiptDataUrl || '',
    notes: expense.notes || '',
  }
}

export function normalizeExpensePayload(
  form,
  { existing = null, expenses = [], addedBy = 'Admin User' } = {},
) {
  const now = new Date().toISOString()
  return {
    id: existing?.id || `exp-${Date.now()}`,
    expenseCode: existing?.expenseCode || generateExpenseCode(expenses),
    title: String(form.title || '').trim(),
    category: form.category,
    customCategory: form.category === 'Other' ? String(form.customCategory || '').trim() : '',
    description: String(form.description || '').trim(),
    amount: Number(form.amount) || 0,
    expenseDate: form.expenseDate,
    paymentMethod: form.paymentMethod,
    paymentStatus: form.paymentStatus,
    vendorName: String(form.vendorName || '').trim(),
    referenceNumber: String(form.referenceNumber || '').trim(),
    receiptDataUrl: form.receiptDataUrl || '',
    addedBy: existing?.addedBy || addedBy,
    notes: String(form.notes || '').trim(),
    approvalStatus: existing?.approvalStatus || 'Pending',
    decisionDate: existing?.decisionDate || '',
    decidedBy: existing?.decidedBy || '',
    rejectionReason: existing?.rejectionReason || '',
    approvalHistory: Array.isArray(existing?.approvalHistory) ? [...existing.approvalHistory] : [],
    hostelId: ADMIN_HOSTEL.id,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function applyExpenseDecision(expense, { action, by, reason = '' }) {
  const now = new Date().toISOString()
  const decisionDate = now.slice(0, 10)
  const historyEntry = {
    action,
    by,
    at: now,
    reason: reason || '',
  }
  return {
    ...expense,
    approvalStatus: action,
    decisionDate,
    decidedBy: by,
    rejectionReason: action === 'Rejected' ? reason || '' : '',
    approvalHistory: [...(expense.approvalHistory || []), historyEntry],
    updatedAt: now,
  }
}

function isSameMonth(value, ref = new Date()) {
  if (!value) return false
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return date.getMonth() === ref.getMonth() && date.getFullYear() === ref.getFullYear()
}

export function getExpenseStats(expenses = []) {
  const list = Array.isArray(expenses) ? expenses : []
  const approved = list.filter((e) => e.approvalStatus === 'Approved')
  const pending = list.filter((e) => e.approvalStatus === 'Pending')
  const rejected = list.filter((e) => e.approvalStatus === 'Rejected')
  const thisMonth = list.filter((e) => isSameMonth(e.expenseDate))
  return {
    total: list.length,
    totalAmount: list.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    thisMonthAmount: thisMonth.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    thisMonthCount: thisMonth.length,
    pending: pending.length,
    pendingAmount: pending.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    approved: approved.length,
    approvedAmount: approved.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    rejected: rejected.length,
    rejectedAmount: rejected.reduce((sum, e) => sum + Number(e.amount || 0), 0),
  }
}

export function groupExpensesByCategory(expenses = []) {
  const map = {}
  expenses.forEach((expense) => {
    if (expense.approvalStatus !== 'Approved') return
    const key = resolveCategory(expense)
    map[key] = (map[key] || 0) + Number(expense.amount || 0)
  })
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}

export function getMonthlyApprovedExpenseTotals(expenses = [], year = new Date().getFullYear()) {
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(year, i, 1).toLocaleString('en', { month: 'short' }),
    amount: 0,
  }))
  expenses.forEach((expense) => {
    if (expense.approvalStatus !== 'Approved') return
    const date = new Date(expense.expenseDate)
    if (Number.isNaN(date.getTime()) || date.getFullYear() !== year) return
    months[date.getMonth()].amount += Number(expense.amount || 0)
  })
  return months
}
