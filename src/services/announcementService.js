import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { ANNOUNCEMENTS_STORAGE_KEY, SEED_ANNOUNCEMENTS } from '../data/announcements'

export function loadAnnouncementsFromStorage() {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY)
    if (!raw) return [...SEED_ANNOUNCEMENTS]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_ANNOUNCEMENTS]
  } catch {
    return [...SEED_ANNOUNCEMENTS]
  }
}

export function saveAnnouncementsToStorage(announcements) {
  localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(announcements))
  window.dispatchEvent(new CustomEvent(`${ANNOUNCEMENTS_STORAGE_KEY}-updated`))
}

export function generateAnnouncementCode(list = []) {
  const numbers = list
    .map((item) => {
      const match = String(item.announcementCode || '').match(/HM-ANN-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-ANN-${String(next).padStart(3, '0')}`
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

export function isAnnouncementExpired(announcement, now = new Date()) {
  if (!announcement?.expiryDate) return false
  const expiry = new Date(announcement.expiryDate)
  if (Number.isNaN(expiry.getTime())) return false
  expiry.setHours(23, 59, 59, 999)
  return now > expiry
}

function resolveStudentFloor(student, rooms = []) {
  if (!student) return ''
  if (student.floor || student.roomFloor) return student.floor || student.roomFloor
  const room = rooms.find((item) => item.number === student.roomNumber)
  return room?.floor || ''
}

/**
 * Student Portal helper (same-origin localStorage only).
 * Drafts never appear. Expired notices are excluded from active lists.
 */
export function getPublishedAnnouncementsForStudent(
  student,
  announcements = null,
  rooms = [],
) {
  const list = announcements || loadAnnouncementsFromStorage()
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const studentFloor = resolveStudentFloor(student, rooms)

  return list.filter((item) => {
    if (item.status !== 'Published') return false
    if (item.hostelId && item.hostelId !== ADMIN_HOSTEL.id) return false
    if (isAnnouncementExpired(item, new Date())) return false

    const publish = item.publishDate ? new Date(item.publishDate) : null
    if (publish && !Number.isNaN(publish.getTime())) {
      publish.setHours(0, 0, 0, 0)
      if (publish > now) return false
    }

    if (!student) return item.targetAudience === 'All Students'

    switch (item.targetAudience) {
      case 'All Students':
        return true
      case 'Specific Student':
        return (
          item.specificStudentId === student.id ||
          (item.selectedStudentIds || []).includes(student.id)
        )
      case 'Selected Students':
        return (item.selectedStudentIds || []).includes(student.id)
      case 'Specific Room':
        return item.targetRoom && item.targetRoom === student.roomNumber
      case 'Specific Floor':
        return Boolean(item.targetFloor) && item.targetFloor === studentFloor
      default:
        return false
    }
  })
}

export function validateAnnouncementForm(form) {
  const errors = {}
  if (!String(form.title || '').trim()) errors.title = 'Title is required'
  if (!form.category) errors.category = 'Category is required'
  if (!String(form.message || '').trim()) errors.message = 'Message is required'
  if (!form.targetAudience) errors.targetAudience = 'Target audience is required'
  if (form.targetAudience === 'Specific Student' && !form.specificStudentId) {
    errors.specificStudentId = 'Select a student'
  }
  if (form.targetAudience === 'Selected Students' && !(form.selectedStudentIds || []).length) {
    errors.selectedStudentIds = 'Select at least one student'
  }
  if (form.targetAudience === 'Specific Room' && !form.targetRoom) {
    errors.targetRoom = 'Room is required'
  }
  if (form.targetAudience === 'Specific Floor' && !form.targetFloor) {
    errors.targetFloor = 'Floor is required'
  }
  if (!form.priority) errors.priority = 'Priority is required'
  if (!form.publishDate) errors.publishDate = 'Publish date is required'
  if (!form.status) errors.status = 'Status is required'
  if (form.expiryDate && form.publishDate && form.expiryDate < form.publishDate) {
    errors.expiryDate = 'Expiry date must be on or after publish date'
  }
  return errors
}

export function announcementToFormValues(item) {
  if (!item) return null
  return {
    title: item.title || '',
    category: item.category || 'General Announcement',
    message: item.message || '',
    targetAudience: item.targetAudience || 'All Students',
    specificStudentId:
      item.specificStudentId ||
      (item.targetAudience === 'Specific Student' ? item.selectedStudentIds?.[0] || '' : ''),
    selectedStudentIds: Array.isArray(item.selectedStudentIds) ? [...item.selectedStudentIds] : [],
    targetRoom: item.targetRoom || '',
    targetFloor: item.targetFloor || '',
    priority: item.priority || 'Normal',
    publishDate: item.publishDate || '',
    expiryDate: item.expiryDate || '',
    status: item.status || 'Draft',
  }
}

export function resolveAudienceLabel(item, students = []) {
  if (!item) return '—'
  if (item.targetAudience === 'Specific Student') {
    const id = item.specificStudentId || item.selectedStudentIds?.[0]
    const student = students.find((s) => s.id === id)
    return student ? student.fullName : 'Specific Student'
  }
  if (item.targetAudience === 'Specific Room') {
    return `Room ${item.targetRoom || '—'}`
  }
  if (item.targetAudience === 'Specific Floor') {
    return item.targetFloor || '—'
  }
  if (item.targetAudience === 'Selected Students') {
    const count = (item.selectedStudentIds || []).length
    return `Selected (${count})`
  }
  return item.targetAudience || '—'
}

function deriveStatus(form) {
  const status = form.status || 'Draft'
  if (status === 'Draft') return 'Draft'
  if (status === 'Published' || status === 'Scheduled') {
    const today = new Date().toISOString().slice(0, 10)
    if (form.publishDate && form.publishDate > today) return 'Scheduled'
    return 'Published'
  }
  return status
}

export function normalizeAnnouncementPayload(form, { existing = null, list = [] } = {}) {
  const now = new Date().toISOString()
  const status = deriveStatus(form)
  return {
    id: existing?.id || `ann-${Date.now()}`,
    announcementCode: existing?.announcementCode || generateAnnouncementCode(list),
    title: String(form.title || '').trim(),
    category: form.category,
    message: String(form.message || '').trim(),
    targetAudience: form.targetAudience,
    specificStudentId:
      form.targetAudience === 'Specific Student' ? form.specificStudentId || '' : '',
    selectedStudentIds:
      form.targetAudience === 'Selected Students'
        ? [...(form.selectedStudentIds || [])]
        : form.targetAudience === 'Specific Student' && form.specificStudentId
          ? [form.specificStudentId]
          : [],
    targetRoom: form.targetAudience === 'Specific Room' ? form.targetRoom : '',
    targetFloor: form.targetAudience === 'Specific Floor' ? form.targetFloor : '',
    priority: form.priority,
    publishDate: form.publishDate,
    expiryDate: form.expiryDate || '',
    status,
    hostelId: ADMIN_HOSTEL.id,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function getAnnouncementStats(list = []) {
  const items = Array.isArray(list) ? list : []
  return {
    total: items.length,
    published: items.filter((item) => item.status === 'Published').length,
    drafts: items.filter((item) => item.status === 'Draft').length,
    scheduled: items.filter((item) => item.status === 'Scheduled').length,
  }
}
