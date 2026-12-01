import { useMemo, useState } from 'react'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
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
              className={`w-full max-w-[28px] rounded-t-[10px] ${bar.active ? 'bg-[#00265C]' : 'bg-[#E8EBF1]'}`}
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

export default function Reports() {
  const [range, setRange] = useState('Last 30 days')
  const students = useMemo(() => loadStudentsForAdmin(), [range])
  const rooms = useMemo(() => loadRoomsFromStorage(), [range])
  const payments = useMemo(() => loadPaymentsFromStorage(), [range])
  const complaints = useMemo(() => loadComplaintsFromStorage(), [range])

  const studentStats = getStudentStats(students)
  const roomStats = getRoomStats(rooms, students)
  const paymentStats = getPaymentStats(payments)
  const incomeBars = getMonthlyIncomeBars(payments)
  const pendingDues = students.reduce((sum, s) => sum + Number(s.remainingBalance || 0), 0)

  const admissionRows = students
    .slice()
    .sort((a, b) => new Date(b.admissionDate || 0) - new Date(a.admissionDate || 0))
    .slice(0, 5)
    .map((s) => ({
      student: s.fullName,
      room: s.roomNumber || '—',
      status: s.status,
    }))

  const paymentRows = payments.slice(0, 5).map((p) => ({
    student: p.studentName,
    amount: formatCurrency(p.amount),
    status: p.status,
  }))

  const occupancyRows = rooms.slice(0, 5).map((room) => {
    const enriched = enrichRoom(room, students)
    return {
      floor: enriched.floor,
      occupied: `${enriched.occupiedBeds}/${enriched.capacity}`,
      status: enriched.computedStatus,
    }
  })

  const exportCsv = () => {
    const lines = [
      'Report,Value',
      `Hostel,${ADMIN_HOSTEL.name}`,
      `Total Students,${studentStats.total}`,
      `Active Students,${studentStats.active}`,
      `Total Rooms,${roomStats.total}`,
      `Occupied Rooms,${roomStats.occupied}`,
      `Available Beds,${roomStats.availableBeds}`,
      `Total Payments,${paymentStats.total}`,
      `Collected,${paymentStats.totalAmount}`,
      `Outstanding Dues,${pendingDues}`,
      `Open Complaints,${complaints.filter((c) => c.status !== 'Resolved').length}`,
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `hostel-markaz-${ADMIN_HOSTEL.id}-report.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const printReport = () => {
    const win = window.open('', '_blank', 'width=900,height=1000')
    if (!win) return
    win.document.write(`
      <html><head><title>Hostel Markaz Report</title>
      <style>body{font-family:Arial;padding:32px;color:#121212}h1{color:#00265C}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #EEF0F4;padding:10px;text-align:left;font-size:13px}</style></head>
      <body>
        <h1>Hostel Markaz</h1>
        <p>${ADMIN_HOSTEL.name} · Operational Report (${range})</p>
        <table>
          <tr><th>Metric</th><th>Value</th></tr>
          <tr><td>Total Students</td><td>${studentStats.total}</td></tr>
          <tr><td>Active Students</td><td>${studentStats.active}</td></tr>
          <tr><td>Total Rooms</td><td>${roomStats.total}</td></tr>
          <tr><td>Occupied Rooms</td><td>${roomStats.occupied}</td></tr>
          <tr><td>Available Beds</td><td>${roomStats.availableBeds}</td></tr>
          <tr><td>Collected Payments</td><td>${formatCurrency(paymentStats.totalAmount)}</td></tr>
          <tr><td>Outstanding Dues</td><td>${formatCurrency(pendingDues)}</td></tr>
          <tr><td>Open Complaints</td><td>${complaints.filter((c) => c.status !== 'Resolved').length}</td></tr>
        </table>
      </body></html>`)
    win.document.close()
    win.print()
  }

  return (
    <>
      <div className="mb-[20px] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#121212]">
            Reports
          </h1>
          <p className="mt-[10px] text-[13px] text-[#667085]">
            Operational reports for {ADMIN_HOSTEL.name}.
          </p>
        </div>
        <div className="flex flex-wrap gap-[10px]">
          <CustomSelect
            value={range}
            onChange={setRange}
            options={['Last 7 days', 'Last 30 days', 'Last 90 days', 'This year']}
          />
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-[38px] items-center rounded-full border border-[#E6EAF0] px-[16px] text-[13px] font-semibold text-[#667085] hover:border-[#00265C] hover:text-[#00265C]"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={printReport}
            className="inline-flex h-[38px] items-center rounded-full bg-[#00265C] px-[16px] text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,38,92,0.22)]"
          >
            Print Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Students" value={studentStats.total} change="+12%" icon="users" iconBg="#00265C" />
        <MetricCard title="Room Occupancy" value={roomStats.occupied} change="+08%" icon="bed" iconBg="#FF9800" />
        <MetricCard title="Collections" value={formatCurrency(paymentStats.totalAmount)} change="+15%" icon="wallet" iconBg="#4CAF7A" />
        <MetricCard title="Outstanding" value={formatCurrency(pendingDues)} change="+06%" icon="receipt" iconBg="#EF8580" />
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-3">
        <IncomeChart bars={incomeBars} />
        <DataTableCard
          title="Recent Admissions"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'room', label: 'Room' },
            { key: 'status', label: 'Status' },
          ]}
          rows={admissionRows}
        />
        <DataTableCard
          title="Recent Payments"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'amount', label: 'Amount' },
            { key: 'status', label: 'Status' },
          ]}
          rows={paymentRows}
        />
      </div>

      <div className="mt-[16px]">
        <DataTableCard
          title="Room Occupancy Snapshot"
          columns={[
            { key: 'floor', label: 'Floor', primary: true },
            { key: 'occupied', label: 'Occupied' },
            { key: 'status', label: 'Status' },
          ]}
          rows={occupancyRows}
        />
      </div>
    </>
  )
}
