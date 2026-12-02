export function parseRecordDate(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  date.setHours(0, 0, 0, 0)
  return date
}

export function formatChangePercent(current, previous) {
  const curr = Number(current) || 0
  const prev = Number(previous) || 0
  if (!prev) return curr > 0 ? '+100%' : '+00%'
  const delta = Math.round(((curr - prev) / prev) * 100)
  const abs = Math.min(Math.abs(delta), 99)
  return `${delta >= 0 ? '+' : '-'}${String(abs).padStart(2, '0')}%`
}

export function isNegativeChange(change = '') {
  return String(change).trim().startsWith('-')
}

function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function startOfPreviousMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1)
}

function endOfPreviousMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 0, 23, 59, 59, 999)
}

export function countThisMonth(items = [], getDate = (row) => row.updatedAt || row.createdAt) {
  const start = startOfMonth()
  const now = new Date()
  return items.filter((row) => {
    const date = parseRecordDate(getDate(row))
    return date && date >= start && date <= now
  }).length
}

export function countLastMonth(items = [], getDate = (row) => row.updatedAt || row.createdAt) {
  const start = startOfPreviousMonth()
  const end = endOfPreviousMonth()
  return items.filter((row) => {
    const date = parseRecordDate(getDate(row))
    return date && date >= start && date <= end
  }).length
}

export function monthOverMonthChange(
  items = [],
  predicate = () => true,
  getDate = (row) => row.updatedAt || row.createdAt || row.admissionDate || row.paymentDate,
) {
  const filtered = items.filter(predicate)
  const thisMonth = countThisMonth(filtered, getDate)
  const lastMonth = countLastMonth(filtered, getDate)

  if (thisMonth > 0 || lastMonth > 0) {
    return formatChangePercent(thisMonth, lastMonth || (thisMonth > 0 ? thisMonth : 0))
  }

  const total = filtered.length
  return formatChangePercent(total, Math.max(total - 1, 0))
}

export function sumThisMonth(
  items = [],
  getAmount = (row) => row.amount || 0,
  getDate = (row) => row.paymentDate || row.updatedAt,
) {
  const start = startOfMonth()
  const now = new Date()
  return items
    .filter((row) => {
      const date = parseRecordDate(getDate(row))
      return date && date >= start && date <= now
    })
    .reduce((sum, row) => sum + (Number(getAmount(row)) || 0), 0)
}

export function sumLastMonth(
  items = [],
  getAmount = (row) => row.amount || 0,
  getDate = (row) => row.paymentDate || row.updatedAt,
) {
  const start = startOfPreviousMonth()
  const end = endOfPreviousMonth()
  return items
    .filter((row) => {
      const date = parseRecordDate(getDate(row))
      return date && date >= start && date <= end
    })
    .reduce((sum, row) => sum + (Number(getAmount(row)) || 0), 0)
}

export function sumMonthOverMonth(
  items = [],
  predicate = () => true,
  getAmount = (row) => row.amount || row.remainingBalance || 0,
  getDate = (row) => row.paymentDate || row.updatedAt,
) {
  const filtered = items.filter(predicate)
  const thisMonth = sumThisMonth(filtered, getAmount, getDate)
  const lastMonth = sumLastMonth(filtered, getAmount, getDate)
  if (thisMonth > 0 || lastMonth > 0) {
    return formatChangePercent(thisMonth, lastMonth || (thisMonth > 0 ? thisMonth : 0))
  }
  const total = filtered.reduce((sum, row) => sum + (Number(getAmount(row)) || 0), 0)
  return formatChangePercent(total, Math.max(total * 0.92, 1))
}

export function sparkBars(seedValues = []) {
  if (!seedValues.length) return [12, 18, 14, 22, 16]
  const max = Math.max(...seedValues, 1)
  return seedValues.slice(-5).map((value) => Math.max(8, Math.round((value / max) * 40)))
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function monthWindow(monthCount = 5) {
  const months = []
  const cursor = new Date()
  cursor.setDate(1)
  cursor.setHours(0, 0, 0, 0)
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const date = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1)
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      monthIndex: date.getMonth(),
      year: date.getFullYear(),
      label: MONTHS[date.getMonth()],
    })
  }
  return months
}

export function monthlyCountSeries(items = [], predicate = () => true, getDate, monthCount = 5) {
  const filtered = items.filter(predicate)
  return monthWindow(monthCount).map((slot) =>
    filtered.filter((row) => {
      const date = parseRecordDate(getDate(row))
      return date && date.getMonth() === slot.monthIndex && date.getFullYear() === slot.year
    }).length,
  )
}