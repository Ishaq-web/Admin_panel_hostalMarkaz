import { ADMIN_HOSTEL } from '../constants/adminConfig'

/** Shared key so Student Portal can later read published announcements from the same origin. */
export const ANNOUNCEMENTS_STORAGE_KEY = 'hostel-markaz-admin-announcements'

export const EMPTY_ANNOUNCEMENT_FORM = {
  title: '',
  category: 'General Announcement',
  message: '',
  targetAudience: 'All Students',
  specificStudentId: '',
  selectedStudentIds: [],
  targetRoom: '',
  targetFloor: '',
  priority: 'Normal',
  publishDate: '',
  expiryDate: '',
  status: 'Draft',
}

function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export const SEED_ANNOUNCEMENTS = [
  {
    id: 'ann-001',
    announcementCode: 'HM-ANN-001',
    title: 'March Fee Submission Reminder',
    category: 'Fee Notice',
    message:
      'Please submit March hostel fees before the 10th. Late payments may incur a fine.',
    targetAudience: 'All Students',
    selectedStudentIds: [],
    targetRoom: '',
    targetFloor: '',
    priority: 'Important',
    publishDate: daysAgo(3),
    expiryDate: daysFromNow(10),
    status: 'Published',
    hostelId: ADMIN_HOSTEL.id,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'ann-002',
    announcementCode: 'HM-ANN-002',
    title: 'Quiet Hours Policy',
    category: 'Hostel Rules',
    message:
      'Quiet hours are from 11:00 PM to 6:00 AM. Please keep noise to a minimum.',
    targetAudience: 'All Students',
    selectedStudentIds: [],
    targetRoom: '',
    targetFloor: '',
    priority: 'Normal',
    publishDate: daysAgo(12),
    expiryDate: '',
    status: 'Published',
    hostelId: ADMIN_HOSTEL.id,
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
  {
    id: 'ann-003',
    announcementCode: 'HM-ANN-003',
    title: 'Water Maintenance — Floor 2',
    category: 'Maintenance Notice',
    message:
      'Water supply on Floor 2 will be interrupted tomorrow from 10 AM to 2 PM for tank cleaning.',
    targetAudience: 'Specific Floor',
    selectedStudentIds: [],
    targetRoom: '',
    targetFloor: 'Floor 2',
    priority: 'Urgent',
    publishDate: daysAgo(1),
    expiryDate: daysFromNow(2),
    status: 'Published',
    hostelId: ADMIN_HOSTEL.id,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'ann-004',
    announcementCode: 'HM-ANN-004',
    title: 'Draft: Hostel Meeting Agenda',
    category: 'Important Notice',
    message: 'Monthly hostel meeting agenda is being prepared. Do not publish yet.',
    targetAudience: 'All Students',
    selectedStudentIds: [],
    targetRoom: '',
    targetFloor: '',
    priority: 'Normal',
    publishDate: daysFromNow(5),
    expiryDate: daysFromNow(12),
    status: 'Draft',
    hostelId: ADMIN_HOSTEL.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ann-005',
    announcementCode: 'HM-ANN-005',
    title: 'Fire Drill Notice',
    category: 'Important Notice',
    message: 'A fire drill is scheduled next week. Attendance is mandatory.',
    targetAudience: 'All Students',
    selectedStudentIds: [],
    targetRoom: '',
    targetFloor: '',
    priority: 'Important',
    publishDate: daysFromNow(3),
    expiryDate: daysFromNow(8),
    status: 'Scheduled',
    hostelId: ADMIN_HOSTEL.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]
