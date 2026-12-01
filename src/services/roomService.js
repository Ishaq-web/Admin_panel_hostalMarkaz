import { ADMIN_HOSTEL, ROOM_STATUS_OPTIONS } from '../constants/adminConfig'
import { ROOMS_STORAGE_KEY, SEED_ROOMS, buildBeds } from '../data/rooms'
import { STUDENTS_STORAGE_KEY, SEED_STUDENTS } from '../data/students'

function occupiesBed(student) {
  return Boolean(
    student &&
      student.status !== 'Checked Out' &&
      student.hostelId &&
      student.roomNumber &&
      student.bedNumber,
  )
}

export function loadRoomsFromStorage() {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY)
    if (!raw) return [...SEED_ROOMS]
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : [...SEED_ROOMS]
  } catch {
    return [...SEED_ROOMS]
  }
}

export function saveRoomsToStorage(rooms) {
  localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms))
  window.dispatchEvent(new CustomEvent(`${ROOMS_STORAGE_KEY}-updated`))
}

function loadStudents() {
  try {
    const raw = localStorage.getItem(STUDENTS_STORAGE_KEY)
    if (!raw) return SEED_STUDENTS.filter((s) => s.hostelId === ADMIN_HOSTEL.id)
    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed) ? parsed : SEED_STUDENTS
    return list.filter((s) => s.hostelId === ADMIN_HOSTEL.id || (!s.hostelId && s.status === 'Checked Out'))
  } catch {
    return SEED_STUDENTS.filter((s) => s.hostelId === ADMIN_HOSTEL.id)
  }
}

export function getOccupiedBedsForRoom(students, roomNumber) {
  return students
    .filter(
      (s) =>
        occupiesBed(s) &&
        s.hostelId === ADMIN_HOSTEL.id &&
        s.roomNumber === roomNumber,
    )
    .map((s) => ({
      bed: s.bedNumber,
      studentId: s.id,
      studentName: s.fullName,
      studentCode: s.studentId,
    }))
}

export function enrichRoom(room, students = loadStudents()) {
  const occupied = getOccupiedBedsForRoom(students, room.number)
  const occupiedBeds = occupied.length
  const capacity = room.capacity || room.beds?.length || 0
  const availableBeds = Math.max(0, capacity - occupiedBeds)

  let status = room.status
  if (status !== 'Maintenance') {
    status = availableBeds === 0 ? 'Full' : 'Available'
  }

  return {
    ...room,
    occupiedBeds,
    availableBeds,
    assignedStudents: occupied,
    computedStatus: status,
  }
}

export function getRoomStats(rooms, students = loadStudents()) {
  const enriched = rooms.map((room) => enrichRoom(room, students))
  return {
    total: enriched.length,
    occupied: enriched.filter((r) => r.occupiedBeds > 0).length,
    available: enriched.filter((r) => r.computedStatus === 'Available').length,
    maintenance: enriched.filter((r) => r.status === 'Maintenance').length,
    totalBeds: enriched.reduce((sum, r) => sum + (r.capacity || 0), 0),
    occupiedBeds: enriched.reduce((sum, r) => sum + r.occupiedBeds, 0),
    availableBeds: enriched.reduce((sum, r) => sum + r.availableBeds, 0),
  }
}

export function validateRoomForm(form, { rooms = [], excludeId = null } = {}) {
  const errors = {}
  if (!form.number?.trim()) errors.number = 'Room number is required'
  if (!form.floor) errors.floor = 'Floor is required'
  if (!form.type) errors.type = 'Room type is required'
  const capacity = Number(form.capacity)
  if (!capacity || capacity < 1) errors.capacity = 'Capacity must be at least 1'
  if (capacity > 8) errors.capacity = 'Capacity cannot exceed 8'
  if (form.monthlyPrice === '' || Number(form.monthlyPrice) < 0) {
    errors.monthlyPrice = 'Enter a valid monthly price'
  }
  if (!ROOM_STATUS_OPTIONS.includes(form.status)) errors.status = 'Select a valid status'

  const duplicate = rooms.some(
    (room) =>
      room.id !== excludeId &&
      room.number.trim().toLowerCase() === form.number.trim().toLowerCase(),
  )
  if (duplicate) errors.number = 'Room number already exists'

  return errors
}

export function normalizeRoomPayload(form, { existing = null } = {}) {
  const capacity = Math.max(1, Number(form.capacity) || 1)
  const now = new Date().toISOString()
  return {
    id: existing?.id || `rm-${Date.now()}`,
    hostelId: ADMIN_HOSTEL.id,
    hostelName: ADMIN_HOSTEL.name,
    number: form.number.trim().toUpperCase(),
    floor: form.floor,
    type: form.type,
    capacity,
    beds: buildBeds(capacity),
    monthlyPrice: Number(form.monthlyPrice) || 0,
    status: form.status || 'Available',
    notes: form.notes?.trim() || '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  }
}

export function formatCurrency(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`
}
