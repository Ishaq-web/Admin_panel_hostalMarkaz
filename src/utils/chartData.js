import {
  formatChangePercent,
  monthOverMonthChange,
  monthWindow,
  parseRecordDate,
  sparkBars,
  sumMonthOverMonth,
} from './stats'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function monthSlots(monthCount) {
  const months = []
  const cursor = new Date()
  cursor.setDate(1)
  cursor.setHours(0, 0, 0, 0)
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const date = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1)
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: MONTHS[date.getMonth()],
      monthIndex: date.getMonth(),
      year: date.getFullYear(),
      type: 'month',
    })
  }
  return months
}

function weekWindow(weekCount = 7) {
  const weeks = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (let i = weekCount - 1; i >= 0; i -= 1) {
    const end = new Date(today)
    end.setDate(today.getDate() - i * 7)
    const start = new Date(end)
    start.setDate(end.getDate() - 6)
    weeks.push({
      key: `w-${start.toISOString().slice(0, 10)}`,
      month: `${start.getDate()}/${start.getMonth() + 1}`,
      start,
      end,
      type: 'week',
    })
  }
  return weeks
}

function yearWindow(yearCount = 4) {
  const years = []
  const currentYear = new Date().getFullYear()
  for (let i = yearCount - 1; i >= 0; i -= 1) {
    const year = currentYear - i
    years.push({
      key: `y-${year}`,
      month: String(year),
      year,
      type: 'year',
    })
  }
  return years
}

export function normalizeChartRange(range) {
  if (range === 'Weekly' || range === 'Last 7 days') return 'Weekly'
  if (range === 'Yearly' || range === 'This year') return 'Yearly'
  return 'Monthly'
}

function buildSlots(range) {
  const normalized = normalizeChartRange(range)
  if (normalized === 'Weekly') return weekWindow(7)
  if (normalized === 'Yearly') return yearWindow(4)
  return monthSlots(6)
}

function matchesSlot(date, slot) {
  if (!date) return false
  if (slot.type === 'week') return date >= slot.start && date <= slot.end
  if (slot.type === 'year') return date.getFullYear() === slot.year
  return date.getMonth() === slot.monthIndex && date.getFullYear() === slot.year
}

export function buildIncomeBars(payments = [], range = 'Monthly') {
  const slots = buildSlots(range)
  const totals = slots.map((slot) => {
    const value =
      payments
        .filter((row) => row.status === 'Paid')
        .filter((row) => matchesSlot(parseRecordDate(row.paymentDate || row.createdAt), slot))
        .reduce((sum, row) => sum + Number(row.amount || 0), 0) / 1000

    return {
      month: slot.month,
      value: Number(value.toFixed(1)),
    }
  })

  const maxIndex = totals.reduce(
    (best, bar, index) => (bar.value >= totals[best].value ? index : best),
    0,
  )

  return totals.map((bar, index) => ({
    ...bar,
    active: index === maxIndex && bar.value > 0,
  }))
}

function formatCurrencyShort(amount) {
  const value = Number(amount) || 0
  if (value >= 1000) {
    const k = value / 1000
    return `PKR ${k >= 10 ? Math.round(k) : k.toFixed(1)}k`
  }
  return `PKR ${Math.round(value)}`
}

function formatCurrencyFull(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`
}

export function computeAdminDashboardStats({
  students,
  rooms,
  payments,
  roomStats,
  paymentStats,
  pendingDues,
}) {
  const paymentSpark = buildIncomeBars(payments, 'Monthly').map((bar) => bar.value * 10)
  const admissionSpark = sparkBars(
    monthWindow(5).map((slot) =>
      students.filter((s) => {
        const date = parseRecordDate(s.admissionDate)
        return date && date.getMonth() === slot.monthIndex && date.getFullYear() === slot.year
      }).length,
    ),
  )

  const activeStudents = students.filter((s) => s.status === 'Active')
  const pendingStudents = students.filter(
    (s) => Number(s.remainingBalance) > 0 && s.status !== 'Checked Out',
  )

  return [
    {
      id: 'total-students',
      title: 'Total Students',
      value: String(students.length),
      change: monthOverMonthChange(students, () => true, (s) => s.admissionDate || s.createdAt),
      iconBg: '#00265C',
      icon: 'users',
      bars: admissionSpark,
      barColor: '#00265C',
    },
    {
      id: 'total-rooms',
      title: 'Total Rooms',
      value: String(roomStats.total),
      change: monthOverMonthChange(rooms, () => true, (r) => r.createdAt),
      iconBg: '#7894C8',
      icon: 'home',
      bars: sparkBars(
        monthWindow(5).map((slot) =>
          rooms.filter((r) => {
            const date = parseRecordDate(r.createdAt)
            return date && date.getMonth() === slot.monthIndex && date.getFullYear() === slot.year
          }).length,
        ),
      ),
      barColor: '#7894C8',
    },
    {
      id: 'occupied-rooms',
      title: 'Occupied Rooms',
      value: String(roomStats.occupied),
      change: monthOverMonthChange(activeStudents, (s) => Boolean(s.roomNumber), (s) => s.admissionDate),
      iconBg: '#FF9800',
      icon: 'bed',
      bars: sparkBars(
        monthWindow(5).map((slot) =>
          activeStudents.filter((s) => {
            const date = parseRecordDate(s.admissionDate)
            return date && date.getMonth() === slot.monthIndex && date.getFullYear() === slot.year
          }).length,
        ),
      ),
      barColor: '#FF9800',
    },
    {
      id: 'available-rooms',
      title: 'Available Rooms',
      value: String(roomStats.available),
      change: formatChangePercent(roomStats.available, Math.max(roomStats.total - roomStats.occupied, 1)),
      iconBg: '#4CAF7A',
      icon: 'bed',
      bars: sparkBars([
        roomStats.available + 2,
        roomStats.available + 1,
        roomStats.available,
        roomStats.available + 1,
        roomStats.available,
      ]),
      barColor: '#4CAF7A',
    },
    {
      id: 'total-payments',
      title: 'Total Payments',
      value: formatCurrencyShort(paymentStats.totalAmount),
      change: sumMonthOverMonth(payments.filter((p) => p.status === 'Paid')),
      iconBg: '#9783D2',
      icon: 'wallet',
      bars: sparkBars(paymentSpark),
      barColor: '#9783D2',
    },
    {
      id: 'pending-dues',
      title: 'Pending Dues',
      value: formatCurrencyFull(pendingDues),
      change: sumMonthOverMonth(
        pendingStudents,
        () => true,
        (s) => Number(s.remainingBalance || 0),
        (s) => s.updatedAt || s.paymentDueDate,
      ),
      iconBg: '#EF8580',
      icon: 'receipt',
      bars: sparkBars([
        pendingStudents.length + 2,
        pendingStudents.length + 1,
        pendingStudents.length,
        Math.max(pendingStudents.length - 1, 0),
        pendingStudents.length,
      ]),
      barColor: '#EF8580',
    },
  ]
}