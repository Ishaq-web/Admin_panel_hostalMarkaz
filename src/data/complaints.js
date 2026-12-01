import { ADMIN_HOSTEL } from '../constants/adminConfig'

export const COMPLAINTS_STORAGE_KEY = 'hostel-markaz-admin-complaints'

export const EMPTY_COMPLAINT_FORM = {
  studentId: '',
  category: 'Maintenance',
  description: '',
  priority: 'Medium',
  status: 'Pending',
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

export const SEED_COMPLAINTS = [
  {
    id: 'cmp-001',
    complaintCode: 'HM-CMP-001',
    studentId: 'stu-001',
    studentName: 'Ahmed Khan',
    studentCode: 'HM-STU-001',
    roomNumber: 'A-204',
    hostelId: ADMIN_HOSTEL.id,
    category: 'Maintenance',
    description: 'AC not cooling properly during night hours.',
    priority: 'High',
    status: 'In Progress',
    submittedAt: daysAgo(4),
    updatedAt: daysAgo(1),
  },
  {
    id: 'cmp-002',
    complaintCode: 'HM-CMP-002',
    studentId: 'stu-004',
    studentName: 'Fatima Noor',
    studentCode: 'HM-STU-004',
    roomNumber: 'A-101',
    hostelId: ADMIN_HOSTEL.id,
    category: 'Cleanliness',
    description: 'Washroom cleaning is delayed on Floor 1.',
    priority: 'Medium',
    status: 'Pending',
    submittedAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'cmp-003',
    complaintCode: 'HM-CMP-003',
    studentId: 'stu-001',
    studentName: 'Ahmed Khan',
    studentCode: 'HM-STU-001',
    roomNumber: 'A-204',
    hostelId: ADMIN_HOSTEL.id,
    category: 'Internet',
    description: 'Wi-Fi disconnects frequently in the evening.',
    priority: 'Low',
    status: 'Resolved',
    submittedAt: daysAgo(12),
    updatedAt: daysAgo(9),
  },
  {
    id: 'cmp-004',
    complaintCode: 'HM-CMP-004',
    studentId: 'stu-007',
    studentName: 'Bilal Ahmed',
    studentCode: 'HM-STU-007',
    roomNumber: 'A-301',
    hostelId: ADMIN_HOSTEL.id,
    category: 'Noise',
    description: 'Noise complaint from neighboring room after 11 PM.',
    priority: 'Medium',
    status: 'Pending',
    submittedAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
]
