import { ADMIN_HOSTEL } from '../constants/adminConfig'

export const PAYMENTS_STORAGE_KEY = 'hostel-markaz-admin-payments'

export const EMPTY_PAYMENT_FORM = {
  studentId: '',
  amount: '',
  paymentDate: '',
  method: 'Cash',
  referenceId: '',
  status: 'Paid',
  notes: '',
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export const SEED_PAYMENTS = [
  {
    id: 'pay-001',
    paymentCode: 'HM-PAY-001',
    studentId: 'stu-001',
    studentName: 'Ahmed Khan',
    studentCode: 'HM-STU-001',
    roomNumber: 'A-204',
    hostelId: ADMIN_HOSTEL.id,
    amount: 22000,
    paymentDate: daysAgo(25),
    method: 'Bank Transfer',
    referenceId: 'TRX-884521',
    status: 'Paid',
    notes: 'Monthly fee + security',
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  {
    id: 'pay-002',
    paymentCode: 'HM-PAY-002',
    studentId: 'stu-004',
    studentName: 'Fatima Noor',
    studentCode: 'HM-STU-004',
    roomNumber: 'A-101',
    hostelId: ADMIN_HOSTEL.id,
    amount: 5000,
    paymentDate: daysAgo(8),
    method: 'JazzCash',
    referenceId: 'JC-99210',
    status: 'Pending',
    notes: 'Partial advance',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
  {
    id: 'pay-003',
    paymentCode: 'HM-PAY-003',
    studentId: 'stu-007',
    studentName: 'Bilal Ahmed',
    studentCode: 'HM-STU-007',
    roomNumber: 'A-301',
    hostelId: ADMIN_HOSTEL.id,
    amount: 15000,
    paymentDate: daysAgo(40),
    method: 'Cash',
    referenceId: 'CASH-441',
    status: 'Paid',
    notes: '',
    createdAt: new Date(Date.now() - 40 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 40 * 86400000).toISOString(),
  },
  {
    id: 'pay-004',
    paymentCode: 'HM-PAY-004',
    studentId: 'stu-001',
    studentName: 'Ahmed Khan',
    studentCode: 'HM-STU-001',
    roomNumber: 'A-204',
    hostelId: ADMIN_HOSTEL.id,
    amount: 12000,
    paymentDate: daysAgo(3),
    method: 'EasyPaisa',
    referenceId: 'EP-11022',
    status: 'Paid',
    notes: 'Current month fee',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
]
