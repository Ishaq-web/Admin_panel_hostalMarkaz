import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import StatCard from '../components/dashboard/StatCard'
import DataTableCard from '../components/common/DataTableCard'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { loadComplaintsFromStorage } from '../services/complaintService'
import {
  formatCurrency,
  getMonthlyIncomeBars,
  getPaymentStats,
  loadPaymentsFromStorage,
  loadStudentsForAdmin,
} from '../services/paymentService'
import { enrichRoom, getRoomStats, loadRoomsFromStorage } from '../services/roomService'
import { getStudentStats } from '../services/studentService'

function IncomeChart({ bars }) {
  const max = Math.max(1, ...bars.map((b) => b.value))
  return (
    <section className="flex min-h-[300px] flex-col rounded-[24px] bg-white px-[22px] pt-[18px] pb-[14px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <h3 className="mb-[12px] text-[15px] font-semibold text-[#121212]">Monthly Income</h3>
      <div className="relative flex min-h-[220px] flex-1 items-end justify-between gap-[10px] px-[6px] pb-[28px]">
        {bars.map((bar) => (
          <div key={bar.month} className="flex w-full flex-col items-center justify-end">
            <div
              className={`w-full max-w-[28px] rounded-t-[10px] ${
                bar.active ? 'bg-[#00265C]' : 'bg-[#E8EBF1]'
              }`}
              style={{ height: `${Math.max(8, (bar.value / max) * 180)}px` }}
              title={`${bar.month}: ${bar.value}k`}
            />
            <span className="mt-[10px] font-sans text-[11px] text-[#98A2B3]">{bar.month}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function OccupancyChart({ rooms, students }) {
  const floors = useMemo(() => {
    const map = {}
    rooms.forEach((room) => {
      const enriched = enrichRoom(room, students)
      if (!map[enriched.floor]) map[enriched.floor] = { floor: enriched.floor, occupied: 0, total: 0 }
      map[enriched.floor].occupied += enriched.occupiedBeds
      map[enriched.floor].total += enriched.capacity
    })
    return Object.values(map)
  }, [rooms, students])

  return (
    <section className="min-h-[300px] rounded-[24px] bg-white px-[22px] pt-[18px] pb-[18px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <h3 className="mb-[16px] text-[15px] font-semibold text-[#121212]">Room Occupancy</h3>
      <div className="space-y-[14px]">
        {floors.map((row) => {
          const pct = row.total ? Math.round((row.occupied / row.total) * 100) : 0
          return (
            <div key={row.floor}>
              <div className="mb-[6px] flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#121212]">{row.floor}</span>
                <span className="text-[#667085]">
                  {row.occupied}/{row.total} · {pct}%
                </span>
              </div>
              <div className="h-[10px] overflow-hidden rounded-full bg-[#EEF0F4]">
                <div className="h-full rounded-full bg-[#00265C]" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
        {floors.length === 0 ? (
          <p className="text-[13px] text-[#98A2B3]">No room occupancy data</p>
        ) : null}
      </div>
    </section>
  )
}

export default function Dashboard() {
  const { search = '' } = useOutletContext() || {}
  const query = search.trim().toLowerCase()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const sync = () => setTick((v) => v + 1)
    const events = [
      'hostel-markaz-students-updated',
      'hostel-markaz-admin-rooms-updated',
      'hostel-markaz-admin-payments-updated',
      'hostel-markaz-admin-complaints-updated',
    ]
    events.forEach((event) => window.addEventListener(event, sync))
    return () => events.forEach((event) => window.removeEventListener(event, sync))
  }, [])

  const students = useMemo(() => loadStudentsForAdmin(), [tick])
  const rooms = useMemo(() => loadRoomsFromStorage(), [tick])
  const payments = useMemo(() => loadPaymentsFromStorage(), [tick])
  const complaints = useMemo(() => loadComplaintsFromStorage(), [tick])

  const studentStats = getStudentStats(students)
  const roomStats = getRoomStats(rooms, students)
  const paymentStats = getPaymentStats(payments)
  const pendingDues = students.reduce((sum, s) => sum + Number(s.remainingBalance || 0), 0)
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length
  const incomeBars = getMonthlyIncomeBars(payments)

  const stats = [
    {
      id: 'total-students',
      title: 'Total Students',
      value: String(studentStats.total),
      change: `+${studentStats.newAdmissions}`,
      iconBg: '#00265C',
      icon: 'users',
      bars: [18, 30, 24, 40, 34],
      barColor: '#00265C',
    },
    {
      id: 'total-rooms',
      title: 'Total Rooms',
      value: String(roomStats.total),
      change: '+08%',
      iconBg: '#7894C8',
      icon: 'home',
      bars: [16, 28, 22, 36, 30],
      barColor: '#7894C8',
    },
    {
      id: 'occupied-rooms',
      title: 'Occupied Rooms',
      value: String(roomStats.occupied),
      change: '+06%',
      iconBg: '#FF9800',
      icon: 'bed',
      bars: [20, 34, 26, 42, 36],
      barColor: '#FF9800',
    },
    {
      id: 'available-rooms',
      title: 'Available Rooms',
      value: String(roomStats.available),
      change: '+10%',
      iconBg: '#4CAF7A',
      icon: 'bed',
      bars: [14, 26, 20, 34, 28],
      barColor: '#4CAF7A',
    },
    {
      id: 'total-payments',
      title: 'Total Payments',
      value: formatCurrency(paymentStats.totalAmount),
      change: '+15%',
      iconBg: '#9783D2',
      icon: 'wallet',
      bars: [18, 30, 24, 40, 34],
      barColor: '#9783D2',
    },
    {
      id: 'pending-dues',
      title: 'Pending Dues',
      value: formatCurrency(pendingDues),
      change: '+06%',
      iconBg: '#EF8580',
      icon: 'receipt',
      bars: [12, 24, 18, 32, 26],
      barColor: '#EF8580',
    },
  ]

  const recentAdmissions = students
    .slice()
    .sort((a, b) => new Date(b.admissionDate || 0) - new Date(a.admissionDate || 0))
    .slice(0, 5)
    .map((s) => ({
      student: s.fullName,
      room: s.roomNumber || '—',
      status: s.status,
    }))

  const recentPayments = payments.slice(0, 5).map((p) => ({
    student: p.studentName,
    amount: formatCurrency(p.amount),
    status: p.status === 'Paid' ? 'Paid' : 'Pending',
  }))

  const recentComplaints = complaints.slice(0, 5).map((c) => ({
    student: c.studentName,
    issue: c.category,
    status: c.status === 'Resolved' ? 'Resolved' : c.status === 'Pending' ? 'Pending' : 'Open',
  }))

  const occupancyRows = rooms.slice(0, 5).map((room) => {
    const enriched = enrichRoom(room, students)
    const ratio = enriched.capacity ? enriched.occupiedBeds / enriched.capacity : 0
    return {
      floor: `${enriched.number} · ${enriched.floor}`,
      occupied: `${enriched.occupiedBeds}/${enriched.capacity}`,
      status: ratio >= 0.85 ? 'High' : ratio >= 0.5 ? 'Medium' : 'Low',
    }
  })

  const filterByQuery = (keys) => (row) =>
    !query || keys.some((key) => String(row[key] || '').toLowerCase().includes(query))

  return (
    <>
      <div className="mb-[20px]">
        <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
          Dashboard
        </h1>
        <p className="mt-[10px] text-[13px] text-[#667085]">
          Overview for {ADMIN_HOSTEL.name}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.id} {...stat} />
        ))}
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-3">
        <IncomeChart bars={incomeBars} />
        <OccupancyChart rooms={rooms} students={students} />
        <DataTableCard
          title="Recent Complaints"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'issue', label: 'Issue' },
            { key: 'status', label: 'Status' },
          ]}
          rows={recentComplaints}
          filterFn={filterByQuery(['student', 'issue'])}
        />
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-3">
        <DataTableCard
          title="Recent Admissions"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'room', label: 'Room' },
            { key: 'status', label: 'Status' },
          ]}
          rows={recentAdmissions}
          filterFn={filterByQuery(['student', 'room'])}
        />
        <DataTableCard
          title="Recent Payments"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'amount', label: 'Amount' },
            { key: 'status', label: 'Status' },
          ]}
          rows={recentPayments}
          filterFn={filterByQuery(['student', 'amount'])}
        />
        <DataTableCard
          title="Room Occupancy"
          columns={[
            { key: 'floor', label: 'Room / Floor', primary: true },
            { key: 'occupied', label: 'Occupied' },
            { key: 'status', label: 'Status' },
          ]}
          rows={occupancyRows}
          filterFn={filterByQuery(['floor'])}
        />
      </div>

      <p className="mt-[12px] text-[12px] text-[#98A2B3]">
        Open complaints: {openComplaints} · Available beds: {roomStats.availableBeds}
      </p>
    </>
  )
}
