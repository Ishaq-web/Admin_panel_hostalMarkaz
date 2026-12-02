/** Staff roles, employment enums, and future RBAC permission matrix (not enforced yet). */

export const STAFF_ROLES = [
  'Manager',
  'Cashier',
  'Warden',
  'Assistant Warden',
  'Receptionist',
  'Security Guard',
  'Maintenance Staff',
  'Cleaner',
  'Custom Role',
]

export const STAFF_DEPARTMENTS = [
  'Administration',
  'Finance',
  'Operations',
  'Security',
  'Maintenance',
  'Housekeeping',
  'Front Desk',
]

export const EMPLOYMENT_TYPES = ['Full-Time', 'Part-Time', 'Contract']
export const SALARY_CYCLES = ['Monthly', 'Weekly', 'Daily']
export const STAFF_STATUS_OPTIONS = ['Active', 'Inactive', 'On Leave']
export const ACCOUNT_STATUS_OPTIONS = ['Active', 'Inactive', 'Suspended']
export const GENDER_OPTIONS = ['Male', 'Female', 'Other']

export const PERMISSION_MODULES = [
  'Dashboard',
  'Students',
  'Rooms',
  'Payments',
  'Expenses',
  'Staff',
  'Complaints',
  'Reports',
  'Settings',
]

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete']

function emptyModulePerms(overrides = {}) {
  return {
    view: false,
    create: false,
    edit: false,
    delete: false,
    ...overrides,
  }
}

function fullAccess() {
  return emptyModulePerms({ view: true, create: true, edit: true, delete: true })
}

function viewOnly() {
  return emptyModulePerms({ view: true })
}

function viewCreateEdit() {
  return emptyModulePerms({ view: true, create: true, edit: true })
}

/** Default permission presets by role — configurable per staff; not route-enforced yet. */
export function getDefaultPermissionsForRole(role) {
  const base = Object.fromEntries(PERMISSION_MODULES.map((m) => [m, emptyModulePerms()]))

  switch (role) {
    case 'Manager':
      return {
        ...base,
        Dashboard: fullAccess(),
        Students: fullAccess(),
        Rooms: fullAccess(),
        Payments: viewCreateEdit(),
        Expenses: viewCreateEdit(),
        Staff: viewCreateEdit(),
        Complaints: fullAccess(),
        Reports: viewOnly(),
        Settings: viewOnly(),
      }
    case 'Cashier':
      return {
        ...base,
        Dashboard: viewOnly(),
        Students: viewOnly(),
        Payments: fullAccess(),
        Expenses: fullAccess(),
        Reports: viewOnly(),
      }
    case 'Warden':
    case 'Assistant Warden':
      return {
        ...base,
        Dashboard: viewOnly(),
        Students: fullAccess(),
        Rooms: fullAccess(),
        Complaints: fullAccess(),
        Reports: viewOnly(),
      }
    case 'Receptionist':
      return {
        ...base,
        Dashboard: viewOnly(),
        Students: viewCreateEdit(),
        Rooms: viewOnly(),
        Complaints: viewCreateEdit(),
      }
    case 'Security Guard':
      return {
        ...base,
        Dashboard: viewOnly(),
        Students: viewOnly(),
        Rooms: viewOnly(),
        Complaints: viewCreateEdit(),
      }
    case 'Maintenance Staff':
    case 'Cleaner':
      return {
        ...base,
        Dashboard: viewOnly(),
        Rooms: viewOnly(),
        Complaints: viewCreateEdit(),
      }
    default:
      return base
  }
}

export function createEmptyPermissions() {
  return Object.fromEntries(PERMISSION_MODULES.map((m) => [m, emptyModulePerms()]))
}
