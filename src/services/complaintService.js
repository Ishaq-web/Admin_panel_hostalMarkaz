import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { COMPLAINTS_STORAGE_KEY, SEED_COMPLAINTS } from '../data/complaints'

export function loadComplaintsFromStorage() {
  try {
    const raw = localStorage.getItem(COMPLAINTS_STORAGE_KEY)
    if (!raw) return [...SEED_COMPLAINTS]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_COMPLAINTS]
  } catch {
    return [...SEED_COMPLAINTS]
  }
}

export function saveComplaintsToStorage(complaints) {
  localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(complaints))
  window.dispatchEvent(new CustomEvent(`${COMPLAINTS_STORAGE_KEY}-updated`))
}

export function generateComplaintCode(complaints) {
  const numbers = complaints
    .map((c) => {
      const match = String(c.complaintCode || '').match(/HM-CMP-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-CMP-${String(next).padStart(3, '0')}`
}

export function validateComplaintForm(form) {
  const errors = {}
  if (!form.studentId) errors.studentId = 'Student is required'
  if (!form.category) errors.category = 'Category is required'
  if (!form.description?.trim()) errors.description = 'Description is required'
  if (!form.priority) errors.priority = 'Priority is required'
  if (!form.status) errors.status = 'Status is required'
  return errors
}

export function normalizeComplaintPayload(
  form,
  { existing = null, complaints = [], student = null } = {},
) {
  const now = new Date().toISOString()
  return {
    id: existing?.id || `cmp-${Date.now()}`,
    complaintCode: existing?.complaintCode || generateComplaintCode(complaints),
    studentId: form.studentId,
    studentName: student?.fullName || existing?.studentName || '',
    studentCode: student?.studentId || existing?.studentCode || '',
    roomNumber: student?.roomNumber || existing?.roomNumber || '',
    hostelId: ADMIN_HOSTEL.id,
    category: form.category,
    description: form.description.trim(),
    priority: form.priority,
    status: form.status,
    submittedAt: existing?.submittedAt || now,
    updatedAt: now,
  }
}

export function getComplaintStats(complaints) {
  return {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'Pending').length,
    inProgress: complaints.filter((c) => c.status === 'In Progress').length,
    resolved: complaints.filter((c) => c.status === 'Resolved').length,
    high: complaints.filter((c) => c.priority === 'High' && c.status !== 'Resolved').length,
  }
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
