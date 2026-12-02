import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { SEED_STUDENTS, STUDENTS_STORAGE_KEY } from '../data/students'
import { loadRoomsFromStorage } from './roomService'

function getAdminRooms(hostelId = ADMIN_HOSTEL.id) {
  return loadRoomsFromStorage().filter(
    (room) => room.hostelId === hostelId && room.status !== 'Maintenance',
  )
}

function getHostelName(hostelId) {
  return hostelId === ADMIN_HOSTEL.id ? ADMIN_HOSTEL.name : '—'
}

function getRoomByNumber(hostelId, roomNumber) {
  return (
    loadRoomsFromStorage().find(
      (room) => room.hostelId === hostelId && room.number === roomNumber,
    ) || null
  )
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^(\+92|0)?3\d{2}[-\s]?\d{7}$/

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

export function calculateRemainingBalance(monthlyFee, securityDeposit, initialPayment) {
  const total = toNumber(monthlyFee) + toNumber(securityDeposit)
  const paid = toNumber(initialPayment)
  return Math.max(0, total - paid)
}

export function deriveFeeStatus({ remainingBalance, paymentDueDate, initialPayment }) {
  const remaining = toNumber(remainingBalance)
  const paid = toNumber(initialPayment)

  if (remaining <= 0) return 'Paid'
  if (paymentDueDate) {
    const due = new Date(paymentDueDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (!Number.isNaN(due.getTime()) && due < today) return 'Overdue'
  }
  if (paid > 0) return 'Partial'
  return 'Unpaid'
}

export function occupiesBed(student) {
  return Boolean(
    student &&
      student.status !== 'Checked Out' &&
      student.hostelId &&
      student.roomNumber &&
      student.bedNumber,
  )
}

export function getOccupiedBeds(students, excludeStudentId = null) {
  const occupied = new Set()
  students.forEach((student) => {
    if (excludeStudentId && student.id === excludeStudentId) return
    if (!occupiesBed(student)) return
    occupied.add(`${student.hostelId}::${student.roomNumber}::${student.bedNumber}`)
  })
  return occupied
}

export function getAvailableRooms(students, hostelId, excludeStudentId = null) {
  if (!hostelId) return []
  const rooms = getAdminRooms(hostelId)
  const occupied = getOccupiedBeds(students, excludeStudentId)

  return rooms
    .map((room) => {
      const beds = room.beds || []
      const freeBeds = beds.filter(
        (bed) => !occupied.has(`${hostelId}::${room.number}::${bed}`),
      )
      return { ...room, freeBeds, availableBedCount: freeBeds.length }
    })
    .filter((room) => room.availableBedCount > 0)
}

export function getAvailableBeds(students, hostelId, roomNumber, excludeStudentId = null) {
  const room = getRoomByNumber(hostelId, roomNumber)
  if (!room) return []
  const occupied = getOccupiedBeds(students, excludeStudentId)
  return room.beds.filter((bed) => !occupied.has(`${hostelId}::${roomNumber}::${bed}`))
}

export function isBedAvailable(students, hostelId, roomNumber, bedNumber, excludeStudentId = null) {
  if (!hostelId || !roomNumber || !bedNumber) return true
  const occupied = getOccupiedBeds(students, excludeStudentId)
  return !occupied.has(`${hostelId}::${roomNumber}::${bedNumber}`)
}

export function generateStudentId(students) {
  const numbers = students
    .map((s) => {
      const match = String(s.studentId || '').match(/HM-STU-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)

  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-STU-${String(next).padStart(3, '0')}`
}

export function validateStudentForm(form, { students = [], excludeStudentId = null } = {}) {
  const errors = {}

  if (!form.fullName?.trim()) errors.fullName = 'Full name is required'
  if (!form.fatherName?.trim()) errors.fatherName = 'Father name is required'
  if (!form.gender) errors.gender = 'Gender is required'
  if (!form.email?.trim()) errors.email = 'Email is required'
  else if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'Enter a valid email'
  if (!excludeStudentId) {
    if (!String(form.password || '').trim()) errors.password = 'Password is required'
    else if (String(form.password).trim().length < 6) {
      errors.password = 'Password must be at least 6 characters'
    }
  } else if (String(form.password || '').trim() && String(form.password).trim().length < 6) {
    errors.password = 'Password must be at least 6 characters'
  }
  if (!form.phone?.trim()) errors.phone = 'Phone number is required'
  else if (!PHONE_REGEX.test(form.phone.trim().replace(/\s+/g, ''))) {
    errors.phone = 'Enter a valid Pakistani mobile number'
  }
  if (!form.city?.trim()) errors.city = 'City is required'
  if (!form.guardianName?.trim()) errors.guardianName = 'Guardian name is required'
  if (!form.guardianPhone?.trim()) errors.guardianPhone = 'Guardian phone is required'
  else if (!PHONE_REGEX.test(form.guardianPhone.trim().replace(/\s+/g, ''))) {
    errors.guardianPhone = 'Enter a valid phone number'
  }
  if (!form.institution?.trim()) errors.institution = 'Institution is required'
  if (!form.admissionDate) errors.admissionDate = 'Admission date is required'
  if (!form.status) errors.status = 'Student status is required'

  const occupiesAssignment = form.status !== 'Checked Out'
  if (occupiesAssignment) {
    if (!form.hostelId) errors.hostelId = 'Assigned hostel is required'
    if (!form.roomNumber) errors.roomNumber = 'Room number is required'
    if (!form.bedNumber) errors.bedNumber = 'Bed number is required'
  }

  if (form.monthlyFee !== '' && toNumber(form.monthlyFee) < 0) {
    errors.monthlyFee = 'Monthly fee cannot be negative'
  }
  if (form.securityDeposit !== '' && toNumber(form.securityDeposit) < 0) {
    errors.securityDeposit = 'Security deposit cannot be negative'
  }
  if (form.initialPayment !== '' && toNumber(form.initialPayment) < 0) {
    errors.initialPayment = 'Initial payment cannot be negative'
  }

  if (
    form.status !== 'Checked Out' &&
    form.hostelId &&
    form.roomNumber &&
    form.bedNumber &&
    !isBedAvailable(students, form.hostelId, form.roomNumber, form.bedNumber, excludeStudentId)
  ) {
    errors.bedNumber = 'This bed is already occupied by another student'
  }

  const duplicateEmail = students.some(
    (s) =>
      s.id !== excludeStudentId &&
      s.email?.trim().toLowerCase() === form.email?.trim().toLowerCase(),
  )
  if (duplicateEmail) errors.email = 'A student with this email already exists'

  return errors
}

export function normalizeStudentPayload(form, { existing = null, students = [] } = {}) {
  const monthlyFee = toNumber(form.monthlyFee)
  const securityDeposit = toNumber(form.securityDeposit)
  const initialPayment = toNumber(form.initialPayment)
  const remainingBalance = calculateRemainingBalance(monthlyFee, securityDeposit, initialPayment)
  const feeStatus = deriveFeeStatus({
    remainingBalance,
    paymentDueDate: form.paymentDueDate,
    initialPayment,
  })

  const status = form.status || 'Active'
  const clearedAssignment = status === 'Checked Out'

  const studentId = existing?.studentId || generateStudentId(students)
  const now = new Date().toISOString()

  return {
    id: existing?.id || `stu-${Date.now()}`,
    studentId,
    profilePicture: form.profilePicture || '',
    fullName: form.fullName.trim(),
    fatherName: form.fatherName.trim(),
    gender: form.gender,
    dateOfBirth: form.dateOfBirth || '',
    cnic: form.cnic?.trim() || '',
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    password: String(form.password || '').trim()
      ? String(form.password).trim()
      : existing?.password || '',
    permanentAddress: form.permanentAddress?.trim() || '',
    city: form.city.trim(),
    guardianName: form.guardianName.trim(),
    relationship: form.relationship || 'Father',
    guardianPhone: form.guardianPhone.trim(),
    alternateContact: form.alternateContact?.trim() || '',
    guardianAddress: form.guardianAddress?.trim() || '',
    institution: form.institution.trim(),
    department: form.department?.trim() || '',
    degree: form.degree?.trim() || '',
    registrationNumber: form.registrationNumber?.trim() || '',
    academicSession: form.academicSession?.trim() || '',
    hostelId: clearedAssignment ? '' : form.hostelId,
    hostelName: clearedAssignment ? '' : getHostelName(form.hostelId),
    roomNumber: clearedAssignment ? '' : form.roomNumber,
    bedNumber: clearedAssignment ? '' : form.bedNumber,
    admissionDate: form.admissionDate,
    expectedCheckoutDate: form.expectedCheckoutDate || '',
    accommodationType: form.accommodationType || 'Shared Room',
    monthlyFee,
    securityDeposit,
    initialPayment,
    remainingBalance,
    paymentDueDate: form.paymentDueDate || '',
    feeStatus,
    emergencyContact: form.emergencyContact?.trim() || '',
    medicalNotes: form.medicalNotes?.trim() || '',
    specialInstructions: form.specialInstructions?.trim() || '',
    status,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function loadStudentsFromStorage() {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY)
    if (!raw) return [...SEED_STUDENTS]
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) return [...SEED_STUDENTS]
    return parsed
  } catch {
    return [...SEED_STUDENTS]
  }
}

export function saveStudentsToStorage(students) {
  localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students))
  window.dispatchEvent(new CustomEvent('hostel-markaz-students-updated'))
}

export function getStudentStats(students) {
  const list = Array.isArray(students) ? students : []
  const thirtyDaysAgo = Date.now() - 30 * 86400000

  return {
    total: list.length,
    active: list.filter((s) => s.status === 'Active').length,
    inactive: list.filter((s) => s.status === 'Inactive').length,
    newAdmissions: list.filter((s) => {
      const date = s.admissionDate ? new Date(s.admissionDate).getTime() : 0
      return date >= thirtyDaysAgo
    }).length,
    checkedOut: list.filter((s) => s.status === 'Checked Out').length,
  }
}

export function formatCurrency(amount) {
  const value = toNumber(amount)
  return `PKR ${value.toLocaleString('en-PK')}`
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

export function getStudentInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export function getFilterOptions(students) {
  const hostelNames = [...new Set(students.map((s) => s.hostelName).filter(Boolean))].sort()
  const roomNumbers = loadRoomsFromStorage().map((room) => room.number)
  const rooms = [...new Set([
    ...roomNumbers,
    ...students.map((s) => s.roomNumber).filter(Boolean),
  ])].sort()

  return {
    hostels: hostelNames,
    rooms,
  }
}

export function getAdminHostelStudents(students) {
  return students.filter(
    (student) =>
      student.hostelId === ADMIN_HOSTEL.id ||
      (student.status === 'Checked Out' &&
        (!student.hostelId || student.hostelName === ADMIN_HOSTEL.name)),
  )
}
