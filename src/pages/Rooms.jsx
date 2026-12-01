import { useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import RoomForm from '../components/rooms/RoomForm'
import { PAGE_SIZE, ROOM_STATUS_OPTIONS, ROOM_TYPES } from '../constants/adminConfig'
import { SEED_ROOMS, ROOMS_STORAGE_KEY } from '../data/rooms'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  enrichRoom,
  formatCurrency,
  getRoomStats,
  normalizeRoomPayload,
  validateRoomForm,
} from '../services/roomService'
import { loadStudentsFromStorage } from '../services/studentService'
import { ADMIN_HOSTEL } from '../constants/adminConfig'

export default function Rooms() {
  const {
    items: rooms,
    toast,
    submitting,
    setSubmitting,
    clearToast,
    addItem,
    updateItem,
    removeItem,
    showToast,
  } = useLocalCollection(ROOMS_STORAGE_KEY, SEED_ROOMS)

  const [search, setSearch] = useState('')
  const [floorFilter, setFloorFilter] = useState('Floor')
  const [typeFilter, setTypeFilter] = useState('Type')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [selected, setSelected] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const [students, setStudents] = useState(() => loadStudentsFromStorage())

  useEffect(() => {
    const sync = () => setStudents(loadStudentsFromStorage())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  const enriched = useMemo(
    () => rooms.map((room) => enrichRoom(room, students)),
    [rooms, students],
  )
  const stats = useMemo(() => getRoomStats(rooms, students), [rooms, students])

  const floors = useMemo(
    () => ['Floor', ...new Set(rooms.map((r) => r.floor).filter(Boolean))],
    [rooms],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter((room) => {
      const matchesSearch =
        !q ||
        room.number.toLowerCase().includes(q) ||
        room.type.toLowerCase().includes(q) ||
        room.floor.toLowerCase().includes(q)
      const matchesFloor = floorFilter === 'Floor' || room.floor === floorFilter
      const matchesType = typeFilter === 'Type' || room.type === typeFilter
      const matchesStatus =
        statusFilter === 'Status' ||
        room.computedStatus === statusFilter ||
        room.status === statusFilter
      return matchesSearch && matchesFloor && matchesType && matchesStatus
    })
  }, [enriched, search, floorFilter, typeFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleSubmit = (form) => {
    const errors = validateRoomForm(form, {
      rooms,
      excludeId: formMode === 'edit' ? selected?.id : null,
    })
    if (Object.keys(errors).length) return { ok: false, errors }

    setSubmitting(true)
    try {
      if (formMode === 'edit' && selected) {
        updateItem(selected.id, normalizeRoomPayload(form, { existing: selected }))
      } else {
        addItem(normalizeRoomPayload(form))
      }
      setFormOpen(false)
      setSelected(null)
      return { ok: true }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Room Management
          </h1>
          <p className="mt-[10px] text-[13px] leading-[1.5] text-[#667085]">
            Manage rooms for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormMode('add')
            setSelected(null)
            setFormOpen(true)
          }}
          className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
        >
          + Add Room
        </button>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Rooms" value={stats.total} change="+08%" icon="bed" iconBg="#00265C" />
        <MetricCard title="Occupied Rooms" value={stats.occupied} change="+06%" icon="home" iconBg="#FF9800" />
        <MetricCard title="Available Rooms" value={stats.available} change="+10%" icon="bed" iconBg="#4CAF7A" />
        <MetricCard title="Available Beds" value={stats.availableBeds} change="+05%" icon="users" iconBg="#7894C8" />
      </div>

      <div className="mt-[22px] font-syne">
        <div className="mb-[14px] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bricolage text-[32px] font-medium text-[#121212]">Rooms List</h2>
          <div className="flex flex-wrap items-center gap-[10px]">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search"
              className="h-[38px] w-full rounded-full border border-[#E6EAF0] bg-[#FCFCFC] px-[16px] font-syne text-[13px] outline-none placeholder:text-[#9AA1B2] focus:border-[#00265C] sm:w-[180px]"
            />
            <CustomSelect value={floorFilter} onChange={(v) => { setFloorFilter(v); setPage(1) }} options={floors} />
            <CustomSelect value={typeFilter} onChange={(v) => { setTypeFilter(v); setPage(1) }} options={['Type', ...ROOM_TYPES]} />
            <CustomSelect value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1) }} options={['Status', ...ROOM_STATUS_OPTIONS]} />
          </div>
        </div>

        <section className="overflow-hidden rounded-[24px] bg-white shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <div className="overflow-x-auto px-[18px] pt-[18px] pb-[10px]">
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[0.9fr_1fr_1.1fr_0.8fr_0.9fr_0.9fr_1fr_0.9fr_0.85fr] gap-3 px-[16px] md:grid">
              {['Room', 'Floor', 'Type', 'Capacity', 'Occupied', 'Available', 'Price', 'Status', 'Action'].map((label) => (
                <span key={label} className={`text-[12px] font-medium text-[#98A2B3] ${label === 'Action' ? 'text-right' : ''}`}>
                  {label}
                </span>
              ))}
            </div>

            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((room) => (
                <div
                  key={room.id}
                  className="grid grid-cols-[0.9fr_1fr_1.1fr_0.8fr_0.9fr_0.9fr_1fr_0.9fr_0.85fr] items-center gap-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                >
                  <span className="text-[13px] font-medium text-[#121212]">{room.number}</span>
                  <span className="text-[13px] text-[#121212]">{room.floor}</span>
                  <span className="truncate text-[13px] text-[#121212]">{room.type}</span>
                  <span className="text-[13px] text-[#121212]">{room.capacity}</span>
                  <span className="text-[13px] text-[#121212]">{room.occupiedBeds}</span>
                  <span className="text-[13px] text-[#121212]">{room.availableBeds}</span>
                  <span className="font-sans text-[13px] text-[#121212]">{formatCurrency(room.monthlyPrice)}</span>
                  <StatusBadge status={room.computedStatus} />
                  <div className="flex items-center justify-end gap-[8px]">
                    <button type="button" onClick={() => { setSelected(room); setDetailsOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]">
                      <Eye size={15} strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={() => { setSelected(room); setFormMode('edit'); setFormOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]">
                      <Pencil size={15} strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={() => { setSelected(room); setDeleteOpen(true) }} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]">
                      <Trash2 size={15} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>
              ))}
              {paged.length === 0 && (
                <div className="rounded-[14px] border border-dashed border-[#E8EAF0] px-[16px] py-[28px] text-center text-[13px] text-[#98A2B3]">
                  No rooms found
                </div>
              )}
            </div>
          </div>
          <PaginationFooter totalCount={filtered.length} page={currentPage} pageSize={PAGE_SIZE} onPageChange={setPage} />
        </section>
      </div>

      <RoomForm
        open={formOpen}
        mode={formMode}
        initialRoom={selected}
        submitting={submitting}
        onCancel={() => { if (!submitting) { setFormOpen(false); setSelected(null) } }}
        onSubmit={handleSubmit}
      />

      {detailsOpen && selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121212]/45 px-[16px] py-[24px]" onClick={() => setDetailsOpen(false)}>
          <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-[28px] bg-white px-[28px] pt-[26px] pb-[24px] font-syne shadow-[0_24px_60px_rgba(16,24,40,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-bold tracking-[-0.02em] text-[#121212]">Room Details</h2>
                <p className="mt-[8px] text-[13px] text-[#667085]">Room: <span className="font-semibold text-[#121212]">{selected.number}</span></p>
              </div>
              <StatusBadge status={selected.computedStatus || selected.status} />
            </div>
            <div className="mt-[20px] rounded-[20px] border border-[#EEF0F4] px-[18px] py-[18px]">
              <div className="grid grid-cols-1 gap-y-[18px] gap-x-[16px] sm:grid-cols-2">
                {[
                  ['Floor', selected.floor],
                  ['Type', selected.type],
                  ['Capacity', selected.capacity],
                  ['Occupied Beds', selected.occupiedBeds],
                  ['Available Beds', selected.availableBeds],
                  ['Monthly Price', formatCurrency(selected.monthlyPrice)],
                  ['Notes', selected.notes || '—'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[12px] font-medium text-[#98A2B3]">{label}</p>
                    <p className="mt-[8px] text-[14px] font-semibold text-[#121212]">{value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-[18px]">
                <p className="text-[12px] font-medium text-[#98A2B3]">Assigned Students</p>
                <div className="mt-[8px] space-y-[8px]">
                  {(selected.assignedStudents || []).length ? selected.assignedStudents.map((s) => (
                    <div key={s.studentId} className="rounded-[12px] border border-[#E8EAF0] px-[12px] py-[10px] text-[13px] text-[#344054]">
                      {s.studentName} · {s.studentCode} · Bed {s.bed}
                    </div>
                  )) : (
                    <p className="text-[13px] text-[#98A2B3]">No students assigned</p>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-[22px] grid grid-cols-2 gap-[12px]">
              <button type="button" onClick={() => setDetailsOpen(false)} className="rounded-full border border-[#121212] px-[16px] py-[12px] text-[13px] font-semibold">Close</button>
              <button type="button" onClick={() => { setDetailsOpen(false); setFormMode('edit'); setFormOpen(true) }} className="rounded-full bg-[#00265C] px-[16px] py-[12px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)]">Edit Room</button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={deleteOpen}
        title="Delete Room?"
        description={selected ? `Delete room ${selected.number}? Students currently assigned must be moved first if beds are occupied.` : ''}
        confirmLabel="Delete Room"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          if (selected?.occupiedBeds > 0) {
            showToast('Cannot delete a room with assigned students', 'error')
            setDeleteOpen(false)
            return
          }
          removeItem(selected.id)
          setDeleteOpen(false)
          setSelected(null)
        }}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
