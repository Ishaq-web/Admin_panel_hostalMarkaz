import { useEffect, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import CustomSelect from '../components/common/CustomSelect'
import MetricCard from '../components/common/MetricCard'
import DataTableCard from '../components/common/DataTableCard'
import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { COMPLAINTS_STORAGE_KEY } from '../data/complaints'
import { EXPENSES_STORAGE_KEY } from '../data/expenses'
import { PAYMENTS_STORAGE_KEY } from '../data/payments'
import { ROOMS_STORAGE_KEY } from '../data/rooms'
import { STAFF_STORAGE_KEY } from '../data/staff'
import { STUDENTS_STORAGE_KEY } from '../data/students'
import { loadComplaintsFromStorage } from '../services/complaintService'
import {
  formatCurrency as formatExpenseCurrency,
  getExpenseStats,
  groupExpensesByCategory,
  loadExpensesFromStorage,
} from '../services/expenseService'
import {
  formatCurrency,
  getPaymentStats,
  loadPaymentsFromStorage,
  loadStudentsForAdmin,
} from '../services/paymentService'
import { enrichRoom, getRoomStats, loadRoomsFromStorage } from '../services/roomService'
import { getStaffStats, loadStaffFromStorage } from '../services/staffService'
import { getStudentStats } from '../services/studentService'
import RangeSelect from '../components/dashboard/RangeSelect'
import { buildIncomeBars } from '../utils/chartData'
import { monthOverMonthChange, sumMonthOverMonth } from '../utils/stats'
function parseReportDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  date.setHours(0, 0, 0, 0)
  return date
}

function getReportRangeBounds(range) {
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  switch (range) {
    case 'Last 7 days':
      start.setDate(start.getDate() - 6)
      break
    case 'Last 90 days':
      start.setDate(start.getDate() - 89)
      break
    case 'This year':
      start.setMonth(0, 1)
      break
    default:
      start.setDate(start.getDate() - 29)
  }
  return { start, end }
}

function isWithinReportRange(value, bounds) {
  const date = parseReportDate(value)
  if (!date) return false
  return date >= bounds.start && date <= bounds.end
}

function IncomeChart({ bars, range, onRangeChange }) {
  const max = Math.max(1, ...bars.map((b) => b.value))
  return (
    <section className="flex min-h-[300px] flex-col rounded-[24px] bg-white px-[22px] pt-[18px] pb-[14px] font-syne shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
      <div className="mb-[12px] flex items-center justify-between gap-3">
        <h3 className="text-[15px] font-semibold text-[#121212]">Monthly Income</h3>
        <RangeSelect value={range} onChange={onRangeChange} />
      </div>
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

const SYNC_EVENTS = [
  `${STUDENTS_STORAGE_KEY}-updated`,
  'hostel-markaz-students-updated',
  `${ROOMS_STORAGE_KEY}-updated`,
  `${PAYMENTS_STORAGE_KEY}-updated`,
  `${COMPLAINTS_STORAGE_KEY}-updated`,
  `${STAFF_STORAGE_KEY}-updated`,
  `${EXPENSES_STORAGE_KEY}-updated`,
  'storage',
]

export default function Reports() {
  const { search: headerSearch = '' } = useOutletContext() || {}
  const query = headerSearch.trim().toLowerCase()
  const [range, setRange] = useState('Last 30 days')
  const [chartRange, setChartRange] = useState('Monthly')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const sync = () => setTick((v) => v + 1)
    SYNC_EVENTS.forEach((event) => window.addEventListener(event, sync))
    return () => SYNC_EVENTS.forEach((event) => window.removeEventListener(event, sync))
  }, [])

  const bounds = useMemo(() => getReportRangeBounds(range), [range])

  const students = useMemo(() => loadStudentsForAdmin(), [tick])
  const rooms = useMemo(() => loadRoomsFromStorage(), [tick])
  const paymentsAll = useMemo(() => loadPaymentsFromStorage(), [tick])
  const complaintsAll = useMemo(() => loadComplaintsFromStorage(), [tick])
  const staffAll = useMemo(() => loadStaffFromStorage(), [tick])
  const expensesAll = useMemo(() => loadExpensesFromStorage(), [tick])

  const studentsInRange = useMemo(
    () =>
      students.filter(
        (s) =>
          isWithinReportRange(s.admissionDate, bounds) ||
          isWithinReportRange(s.updatedAt, bounds) ||
          isWithinReportRange(s.createdAt, bounds),
      ),
    [students, bounds],
  )

  const paymentsInRange = useMemo(
    () => paymentsAll.filter((p) => isWithinReportRange(p.paymentDate, bounds)),
    [paymentsAll, bounds],
  )

  const complaintsInRange = useMemo(
    () => complaintsAll.filter((c) => isWithinReportRange(c.submittedAt, bounds)),
    [complaintsAll, bounds],
  )

  const expensesInRange = useMemo(
    () => expensesAll.filter((e) => isWithinReportRange(e.expenseDate, bounds)),
    [expensesAll, bounds],
  )

  const studentStats = getStudentStats(studentsInRange.length ? studentsInRange : students)
  const roomStats = getRoomStats(rooms, students)
  const paymentStats = getPaymentStats(paymentsInRange)
  const staffStats = getStaffStats(staffAll)
  const expenseStats = getExpenseStats(expensesInRange)
  const expenseByCategory = useMemo(
    () => groupExpensesByCategory(expensesInRange).slice(0, 5),
    [expensesInRange],
  )
  const incomeBars = useMemo(
    () => buildIncomeBars(paymentsInRange, chartRange),
    [paymentsInRange, chartRange],
  )
  const reportStudents = studentsInRange.length ? studentsInRange : students
  const pendingDues = reportStudents.reduce(
    (sum, s) => sum + Number(s.remainingBalance || 0),
    0,
  )
  const openComplaints = complaintsInRange.filter((c) => c.status !== 'Resolved').length

  const studentDate = (s) => s.admissionDate || s.createdAt || s.updatedAt
  const reportMetricChanges = useMemo(
    () => ({
      students: monthOverMonthChange(reportStudents, () => true, studentDate),
      occupancy: monthOverMonthChange(
        rooms,
        (room) => enrichRoom(room, students).occupiedBeds > 0,
        (room) => room.updatedAt || room.createdAt,
      ),
      collections: sumMonthOverMonth(paymentsInRange.filter((p) => p.status === 'Paid')),
      outstanding: sumMonthOverMonth(
        reportStudents.filter((s) => Number(s.remainingBalance) > 0),
        () => true,
        (s) => Number(s.remainingBalance || 0),
        (s) => s.updatedAt || s.paymentDueDate,
      ),
      staff: monthOverMonthChange(staffAll, () => true, (s) => s.joiningDate || s.createdAt),
      expenses: sumMonthOverMonth(
        expensesInRange.filter((e) => e.approvalStatus === 'Approved'),
        () => true,
        (e) => Number(e.amount || 0),
        (e) => e.expenseDate || e.createdAt,
      ),
    }),
    [reportStudents, rooms, students, paymentsInRange, staffAll, expensesInRange],
  )

  const filterByQuery = (keys) => (row) =>
    !query || keys.some((key) => String(row[key] || '').toLowerCase().includes(query))

  const admissionRows = students
    .filter((s) => isWithinReportRange(s.admissionDate, bounds))
    .slice()
    .sort((a, b) => new Date(b.admissionDate || 0) - new Date(a.admissionDate || 0))
    .slice(0, 5)
    .map((s) => ({
      student: s.fullName,
      room: s.roomNumber || '—',
      status: s.status,
    }))

  const paymentRows = paymentsInRange
    .slice()
    .sort((a, b) => new Date(b.paymentDate || 0) - new Date(a.paymentDate || 0))
    .slice(0, 5)
    .map((p) => ({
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
      `Date Range,${range}`,
      `Total Students,${studentStats.total}`,
      `Active Students,${studentStats.active}`,
      `Total Rooms,${roomStats.total}`,
      `Occupied Rooms,${roomStats.occupied}`,
      `Available Beds,${roomStats.availableBeds}`,
      `Payments In Range,${paymentStats.total}`,
      `Collected,${paymentStats.totalAmount}`,
      `Outstanding Dues,${pendingDues}`,
      `Open Complaints In Range,${openComplaints}`,
      `Total Staff,${staffStats.total}`,
      `Active Staff,${staffStats.active}`,
      `Approved Expenses Amount,${expenseStats.approvedAmount}`,
      `Pending Expenses Amount,${expenseStats.pendingAmount}`,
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
          <tr><td>Open Complaints</td><td>${openComplaints}</td></tr>
          <tr><td>Total Staff</td><td>${staffStats.total}</td></tr>
          <tr><td>Approved Expenses</td><td>${formatExpenseCurrency(expenseStats.approvedAmount)}</td></tr>
          <tr><td>Pending Expenses</td><td>${formatExpenseCurrency(expenseStats.pendingAmount)}</td></tr>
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

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <MetricCard title="Students" value={studentStats.total} change={reportMetricChanges.students} icon="users" iconBg="#00265C" />
        <MetricCard title="Room Occupancy" value={roomStats.occupied} change={reportMetricChanges.occupancy} icon="bed" iconBg="#FF9800" />
        <MetricCard title="Collections" value={formatCurrency(paymentStats.totalAmount)} change={reportMetricChanges.collections} icon="wallet" iconBg="#4CAF7A" />
        <MetricCard title="Outstanding" value={formatCurrency(pendingDues)} change={reportMetricChanges.outstanding} icon="receipt" iconBg="#EF8580" />
        <MetricCard title="Staff" value={staffStats.total} change={reportMetricChanges.staff} icon="users" iconBg="#9783D2" />
        <MetricCard title="Approved Expenses" value={formatExpenseCurrency(expenseStats.approvedAmount)} change={reportMetricChanges.expenses} icon="wallet" iconBg="#7894C8" />
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-3">
        <IncomeChart bars={incomeBars} range={chartRange} onRangeChange={setChartRange} />
        <DataTableCard
          title="Recent Admissions"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'room', label: 'Room' },
            { key: 'status', label: 'Status' },
          ]}
          rows={admissionRows}
          filterFn={filterByQuery(['student', 'room', 'status'])}
        />
        <DataTableCard
          title="Recent Payments"
          columns={[
            { key: 'student', label: 'Student', primary: true },
            { key: 'amount', label: 'Amount' },
            { key: 'status', label: 'Status' },
          ]}
          rows={paymentRows}
          filterFn={filterByQuery(['student', 'amount', 'status'])}
        />
      </div>

      <div className="mt-[16px] grid grid-cols-1 gap-[16px] lg:grid-cols-2">
        <DataTableCard
          title="Room Occupancy Snapshot"
          columns={[
            { key: 'floor', label: 'Floor', primary: true },
            { key: 'occupied', label: 'Occupied' },
            { key: 'status', label: 'Status' },
          ]}
          rows={occupancyRows}
          filterFn={filterByQuery(['floor', 'occupied', 'status'])}
        />
        <DataTableCard
          title="Approved Expenses by Category"
          columns={[
            { key: 'category', label: 'Category', primary: true },
            { key: 'amount', label: 'Amount' },
          ]}
          rows={expenseByCategory.map((row) => ({
            category: row.category,
            amount: formatExpenseCurrency(row.amount),
          }))}
          filterFn={filterByQuery(['category', 'amount'])}
        />
      </div>
    </>
  )
}