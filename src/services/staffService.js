import { ADMIN_HOSTEL } from '../constants/adminConfig'
import {
  createEmptyPermissions,
  getDefaultPermissionsForRole,
  PERMISSION_ACTIONS,
  PERMISSION_MODULES,
} from '../constants/staffConfig'
import { SEED_STAFF, STAFF_STORAGE_KEY } from '../data/staff'

export function loadStaffFromStorage() {
  try {
    const raw = localStorage.getItem(STAFF_STORAGE_KEY)
    if (!raw) return [...SEED_STAFF]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_STAFF]
  } catch {
    return [...SEED_STAFF]
  }
}

export function saveStaffToStorage(staff) {
  localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staff))
  window.dispatchEvent(new CustomEvent(`${STAFF_STORAGE_KEY}-updated`))
}

export function generateStaffCode(staffList = []) {
  const numbers = staffList
    .map((s) => {
      const match = String(s.staffCode || '').match(/HM-STF-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n > 0)
  const next = (numbers.length ? Math.max(...numbers) : 0) + 1
  return `HM-STF-${String(next).padStart(3, '0')}`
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

export function resolveRoleLabel(staff) {
  if (staff?.role === 'Custom Role') return staff.customRole || 'Custom Role'
  return staff?.role || '—'
}

export function normalizePermissions(permissions, role) {
  const defaults = getDefaultPermissionsForRole(role || 'Custom Role')
  const source = permissions && typeof permissions === 'object' ? permissions : defaults
  const next = createEmptyPermissions()
  PERMISSION_MODULES.forEach((module) => {
    const row = source[module] || defaults[module] || {}
    PERMISSION_ACTIONS.forEach((action) => {
      next[module][action] = Boolean(row[action])
    })
  })
  return next
}

export function validateStaffForm(form) {
  const errors = {}
  if (!String(form.fullName || '').trim()) errors.fullName = 'Full name is required'
  if (!form.gender) errors.gender = 'Gender is required'
  if (!String(form.phone || '').trim()) errors.phone = 'Phone number is required'
  if (!String(form.designation || '').trim()) errors.designation = 'Designation is required'
  if (!form.role) errors.role = 'Role is required'
  if (form.role === 'Custom Role' && !String(form.customRole || '').trim()) {
    errors.customRole = 'Custom role name is required'
  }
  if (!form.department) errors.department = 'Department is required'
  if (!form.joiningDate) errors.joiningDate = 'Joining date is required'
  if (!form.employmentType) errors.employmentType = 'Employment type is required'
  if (form.salary === '' || Number(form.salary) < 0) errors.salary = 'Enter a valid salary'
  if (!form.salaryCycle) errors.salaryCycle = 'Salary cycle is required'
  if (!form.status) errors.status = 'Employment status is required'
  if (!String(form.username || '').trim()) errors.username = 'Username or email is required'
  if (!form.accountStatus) errors.accountStatus = 'Account status is required'
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Enter a valid email'
  }
  return errors
}

export function staffToFormValues(staff) {
  if (!staff) return null
  return {
    fullName: staff.fullName || '',
    profilePhoto: staff.profilePhoto || '',
    fatherName: staff.fatherName || '',
    gender: staff.gender || 'Male',
    dateOfBirth: staff.dateOfBirth || '',
    cnic: staff.cnic || '',
    phone: staff.phone || '',
    email: staff.email || '',
    address: staff.address || '',
    designation: staff.designation || '',
    role: staff.role || 'Warden',
    customRole: staff.customRole || '',
    department: staff.department || 'Operations',
    joiningDate: staff.joiningDate || '',
    employmentType: staff.employmentType || 'Full-Time',
    salary: staff.salary ?? '',
    salaryCycle: staff.salaryCycle || 'Monthly',
    status: staff.status || 'Active',
    username: staff.username || '',
    temporaryPassword: '',
    accountStatus: staff.accountStatus || 'Active',
    permissions: normalizePermissions(staff.permissions, staff.role),
  }
}

export function normalizeStaffPayload(form, { existing = null, staffList = [] } = {}) {
  const now = new Date().toISOString()
  const role = form.role || 'Custom Role'
  return {
    id: existing?.id || `stf-${Date.now()}`,
    staffCode: existing?.staffCode || generateStaffCode(staffList),
    fullName: String(form.fullName || '').trim(),
    profilePhoto: form.profilePhoto || '',
    fatherName: String(form.fatherName || '').trim(),
    gender: form.gender,
    dateOfBirth: form.dateOfBirth || '',
    cnic: String(form.cnic || '').trim(),
    phone: String(form.phone || '').trim(),
    email: String(form.email || '').trim(),
    address: String(form.address || '').trim(),
    designation: String(form.designation || '').trim(),
    role,
    customRole: role === 'Custom Role' ? String(form.customRole || '').trim() : '',
    department: form.department,
    hostelId: ADMIN_HOSTEL.id,
    hostelName: ADMIN_HOSTEL.name,
    joiningDate: form.joiningDate,
    employmentType: form.employmentType,
    salary: Number(form.salary) || 0,
    salaryCycle: form.salaryCycle,
    status: form.status,
    username: String(form.username || '').trim(),
    temporaryPassword: form.temporaryPassword
      ? String(form.temporaryPassword)
      : existing?.temporaryPassword || '',
    accountStatus: form.accountStatus,
    permissions: normalizePermissions(form.permissions, role),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function getStaffStats(staffList = []) {
  const list = Array.isArray(staffList) ? staffList : []
  const roleOf = (s) => resolveRoleLabel(s)
  return {
    total: list.length,
    active: list.filter((s) => s.status === 'Active').length,
    inactive: list.filter((s) => s.status === 'Inactive').length,
    managers: list.filter((s) => roleOf(s) === 'Manager' || s.role === 'Manager').length,
    cashiers: list.filter((s) => roleOf(s) === 'Cashier' || s.role === 'Cashier').length,
    wardens: list.filter(
      (s) =>
        s.role === 'Warden' ||
        s.role === 'Assistant Warden' ||
        roleOf(s) === 'Warden' ||
        roleOf(s) === 'Assistant Warden',
    ).length,
  }
}
