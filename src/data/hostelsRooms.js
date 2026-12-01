export const HOSTELS = [
  { id: 'hst-sunrise', name: 'Sunrise Hostel', city: 'Peshawar' },
  { id: 'hst-citynest', name: 'City Nest Hostel', city: 'Islamabad' },
  { id: 'hst-greenvalley', name: 'Green Valley Hostel', city: 'Lahore' },
]

export const ROOMS = [
  // Sunrise Hostel
  { id: 'rm-s-101', hostelId: 'hst-sunrise', number: 'A-101', floor: 'Floor 1', beds: ['B1', 'B2', 'B3'] },
  { id: 'rm-s-102', hostelId: 'hst-sunrise', number: 'A-102', floor: 'Floor 1', beds: ['B1', 'B2'] },
  { id: 'rm-s-204', hostelId: 'hst-sunrise', number: 'A-204', floor: 'Floor 2', beds: ['B1', 'B2', 'B3', 'B4'] },
  { id: 'rm-s-301', hostelId: 'hst-sunrise', number: 'A-301', floor: 'Floor 3', beds: ['B1', 'B2'] },
  // City Nest Hostel
  { id: 'rm-c-105', hostelId: 'hst-citynest', number: 'B-105', floor: 'Floor 1', beds: ['B1', 'B2', 'B3'] },
  { id: 'rm-c-112', hostelId: 'hst-citynest', number: 'B-112', floor: 'Floor 1', beds: ['B1', 'B2'] },
  { id: 'rm-c-220', hostelId: 'hst-citynest', number: 'B-220', floor: 'Floor 2', beds: ['B1', 'B2', 'B3'] },
  { id: 'rm-c-301', hostelId: 'hst-citynest', number: 'B-301', floor: 'Floor 3', beds: ['B1', 'B2'] },
  // Green Valley Hostel
  { id: 'rm-g-110', hostelId: 'hst-greenvalley', number: 'C-110', floor: 'Floor 1', beds: ['B1', 'B2', 'B3'] },
  { id: 'rm-g-210', hostelId: 'hst-greenvalley', number: 'C-210', floor: 'Floor 2', beds: ['B1', 'B2'] },
  { id: 'rm-g-301', hostelId: 'hst-greenvalley', number: 'C-301', floor: 'Floor 3', beds: ['B1', 'B2', 'B3', 'B4'] },
]

export const ACCOMMODATION_TYPES = ['Shared Room', 'Double Room', 'Single Room', 'Premium Suite']

export const GENDER_OPTIONS = ['Male', 'Female', 'Other']

export const RELATIONSHIP_OPTIONS = ['Father', 'Mother', 'Brother', 'Sister', 'Guardian', 'Other']

export const STUDENT_STATUS_OPTIONS = ['Active', 'Inactive', 'Checked Out']

export const FEE_STATUS_OPTIONS = ['Paid', 'Partial', 'Unpaid', 'Overdue']

export function getHostelById(hostelId) {
  return HOSTELS.find((h) => h.id === hostelId) || null
}

export function getHostelName(hostelId) {
  return getHostelById(hostelId)?.name || '—'
}

export function getRoomsByHostel(hostelId) {
  return ROOMS.filter((room) => room.hostelId === hostelId)
}

export function getRoomByNumber(hostelId, roomNumber) {
  return ROOMS.find((room) => room.hostelId === hostelId && room.number === roomNumber) || null
}

export function getAllRoomNumbers() {
  return [...new Set(ROOMS.map((room) => room.number))].sort()
}
