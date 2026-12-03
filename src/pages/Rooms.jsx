import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import AppToast from '../components/common/AppToast'
import ConfirmModal from '../components/common/ConfirmModal'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import PaginationFooter from '../components/common/PaginationFooter'
import StatusBadge from '../components/common/StatusBadge'
import { PAGE_SIZE, ROOM_STATUS_OPTIONS, ROOM_TYPES } from '../constants/adminConfig'
import { APP_ROUTES } from '../constants/navigation'
import { SEED_ROOMS, ROOMS_STORAGE_KEY } from '../data/rooms'
import { useLocalCollection } from '../hooks/useLocalCollection'
import {
  enrichRoom,
  formatCurrency,
  getRoomStats,
} from '../services/roomService'
import { loadStudentsFromStorage } from '../services/studentService'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { monthOverMonthChange } from '../utils/stats'

export default function Rooms() {
  const navigate = useNavigate()
  const { search: headerSearch = '' } = useOutletContext() || {}
  const {
    items: rooms,
    toast,
    clearToast,
    removeItem,
    showToast,
  } = useLocalCollection(ROOMS_STORAGE_KEY, SEED_ROOMS)

  const [search, setSearch] = useState('')
  const [floorFilter, setFloorFilter] = useState('Floor')
  const [typeFilter, setTypeFilter] = useState('Type')
  const [statusFilter, setStatusFilter] = useState('Status')
  const [page, setPage] = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const [students, setStudents] = useState(() => loadStudentsFromStorage())

  useEffect(() => {
    const sync = () => setStudents(loadStudentsFromStorage())
    window.addEventListener('hostel-markaz-students-updated', sync)
    return () => window.removeEventListener('hostel-markaz-students-updated', sync)
  }, [])

  useEffect(() => {
    setSearch(headerSearch)
    setPage(1)
  }, [headerSearch])

  const enriched = useMemo(
    () => rooms.map((room) => enrichRoom(room, students)),
    [rooms, students],
  )
  const stats = useMemo(() => getRoomStats(rooms, students), [rooms, students])
  const metricChanges = useMemo(
    () => ({
      total: monthOverMonthChange(rooms, () => true, (r) => r.createdAt || r.updatedAt),
      occupied: monthOverMonthChange(
        enriched,
        (room) => room.occupiedBeds > 0,
        (room) => room.updatedAt || room.createdAt,
      ),
      available: monthOverMonthChange(
        enriched,
        (room) => room.computedStatus === 'Available',
        (room) => room.updatedAt || room.createdAt,
      ),
      availableBeds: monthOverMonthChange(
        enriched,
        (room) => room.availableBeds > 0,
        (room) => room.updatedAt || room.createdAt,
      ),
    }),
    [enriched, rooms],
  )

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
        <Link
          to={APP_ROUTES.roomNew}
          className="inline-flex h-[42px] shrink-0 items-center justify-center rounded-full bg-[#00265C] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)] transition-colors hover:bg-[#001F4D]"
        >
          + Add Room
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Rooms" value={stats.total} change={metricChanges.total} icon="bed" iconBg="#00265C" />
        <MetricCard title="Occupied Rooms" value={stats.occupied} change={metricChanges.occupied} icon="home" iconBg="#FF9800" />
        <MetricCard title="Available Rooms" value={stats.available} change={metricChanges.available} icon="bed" iconBg="#4CAF7A" />
        <MetricCard title="Available Beds" value={stats.availableBeds} change={metricChanges.availableBeds} icon="users" iconBg="#7894C8" />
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
            <div className="mb-[10px] hidden min-w-[980px] grid-cols-[0.9fr_1fr_1.1fr_0.8fr_0.9fr_0.9fr_1fr_0.85fr_0.95fr] gap-x-3 px-[16px] md:grid">
              {['Room', 'Floor', 'Type', 'Capacity', 'Occupied', 'Available', 'Price', 'Status', 'Action'].map((label) => (
                <span key={label} className={`min-w-0 text-[12px] font-bold tracking-[-0.01em] text-[#667085] ${label === 'Action' ? 'text-right' : ''}`}>
                  {label}
                </span>
              ))}
            </div>

            <div className="flex min-w-[980px] flex-col gap-[10px]">
              {paged.map((room) => (
                <div
                  key={room.id}
                  className="grid min-w-[980px] grid-cols-[0.9fr_1fr_1.1fr_0.8fr_0.9fr_0.9fr_1fr_0.85fr_0.95fr] items-center gap-x-3 rounded-[14px] border border-[#E8EAF0] px-[16px] py-[14px]"
                >
                  <span className="min-w-0 truncate text-[13px] font-medium text-[#121212]">{room.number}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{room.floor}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{room.type}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{room.capacity}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{room.occupiedBeds}</span>
                  <span className="min-w-0 truncate text-[13px] text-[#121212]">{room.availableBeds}</span>
                  <span className="min-w-0 truncate font-sans text-[13px] text-[#121212]">{formatCurrency(room.monthlyPrice)}</span>
                  <div className="min-w-0 justify-self-start"><StatusBadge status={room.computedStatus} /></div>
                  <div className="flex min-w-0 items-center justify-end gap-[8px]">
                    <button type="button" onClick={() => navigate(APP_ROUTES.roomDetails(room.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]">
                      <Eye size={15} strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={() => navigate(APP_ROUTES.roomEdit(room.id))} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#00265C] hover:text-[#00265C]">
                      <Pencil size={15} strokeWidth={1.8} />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(room)} className="flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[#E6EAF0] text-[#98A2B3] hover:border-[#F04438] hover:text-[#F04438]">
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Room?"
        description={
          deleteTarget
            ? `Delete room ${deleteTarget.number}? Students currently assigned must be moved first if beds are occupied.`
            : ''
        }
        confirmLabel="Delete Room"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          if (deleteTarget.occupiedBeds > 0) {
            showToast('Cannot delete a room with assigned students', 'error')
            setDeleteTarget(null)
            return
          }
          removeItem(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />

      <AppToast toast={toast} onClose={clearToast} />
    </>
  )
}
