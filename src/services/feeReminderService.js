import { loadStudentsFromStorage } from './studentService'

/** Shared with Student Portal inbox (`hostel-markaz-student-notifications`). */
export const STUDENT_NOTIFICATIONS_KEY = 'hostel-markaz-student-notifications'
export const FEE_REMINDER_LAST_RUN_KEY = 'hostel-markaz-admin-fee-reminders-last-run'
export const FEE_REMINDER_EVENT = 'hostel-markaz-fee-reminders-updated'

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function monthLabel(date = new Date()) {
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

function formatAmount(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`
}

function readNotificationMap() {
  try {
    const raw = localStorage.getItem(STUDENT_NOTIFICATIONS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function writeNotificationMap(map) {
  localStorage.setItem(STUDENT_NOTIFICATIONS_KEY, JSON.stringify(map))
  window.dispatchEvent(new CustomEvent(FEE_REMINDER_EVENT))
  window.dispatchEvent(new CustomEvent('hostel-markaz-student-notifications-updated'))
}

/** From the 1st of each month, unpaid students get daily alerts until Paid. */
export function shouldSendFeeRemindersToday(now = new Date()) {
  return now.getDate() >= 1
}

export function studentNeedsFeeReminder(student) {
  if (!student || student.status === 'Checked Out') return false
  if (student.feeStatus === 'Paid') return false
  return Number(student.remainingBalance) > 0
}

export function buildFeeReminderNotification(student, dateIso = todayIsoDate()) {
  const amount = formatAmount(student.remainingBalance)
  const month = monthLabel(new Date(`${dateIso}T12:00:00`))
  return {
    id: `fee-reminder-${student.id}-${dateIso}`,
    title: 'Fee payment reminder',
    message: `Your hostel fee for ${month} is still pending (${amount}). Please clear dues today. This reminder will continue daily until your fee is marked Paid.`,
    type: 'fee',
    date: dateIso,
    read: false,
    source: 'admin-fee-reminder',
    studentId: student.id,
  }
}

/**
 * Idempotent daily run: one reminder per unpaid student per calendar day.
 * Returns how many new reminders were created.
 */
export function runDailyFeeReminders({ force = false } = {}) {
  const today = todayIsoDate()

  if (!shouldSendFeeRemindersToday()) {
    return { ok: true, skipped: true, reason: 'before-month-start', created: 0 }
  }

  if (!force) {
    const lastRun = localStorage.getItem(FEE_REMINDER_LAST_RUN_KEY)
    if (lastRun === today) {
      return { ok: true, skipped: true, reason: 'already-ran-today', created: 0 }
    }
  }

  const students = loadStudentsFromStorage().filter(studentNeedsFeeReminder)
  const map = readNotificationMap()
  let created = 0

  students.forEach((student) => {
    const reminder = buildFeeReminderNotification(student, today)
    const list = Array.isArray(map[student.id]) ? [...map[student.id]] : []
    if (list.some((item) => item.id === reminder.id)) return
    map[student.id] = [reminder, ...list]
    created += 1
  })

  localStorage.setItem(FEE_REMINDER_LAST_RUN_KEY, today)
  if (created > 0) writeNotificationMap(map)
  else {
    // Still mark run complete even if nobody was due.
    window.dispatchEvent(new CustomEvent(FEE_REMINDER_EVENT))
  }

  return { ok: true, skipped: false, created, targeted: students.length, date: today }
}

export function getFeeReminderLastRun() {
  return localStorage.getItem(FEE_REMINDER_LAST_RUN_KEY) || ''
}
