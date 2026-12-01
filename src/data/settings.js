import { ADMIN_HOSTEL } from '../constants/adminConfig'

export const SETTINGS_STORAGE_KEY = 'hostel-markaz-admin-settings'

export const DEFAULT_SETTINGS = {
  fullName: 'Admin User',
  role: 'Hostel Admin',
  email: 'admin.sunrise@hostelmarkaz.com',
  phone: '0300-5556677',
  hostelName: ADMIN_HOSTEL.name,
  hostelCity: ADMIN_HOSTEL.city,
  address: ADMIN_HOSTEL.address,
  profilePicture: '',
  notifyPayments: true,
  notifyComplaints: true,
  notifyAdmissions: true,
  notifyOverdue: true,
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}
