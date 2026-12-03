import { ADMIN_HOSTEL } from '../constants/adminConfig'

/** Shared key written by Super Admin Admin Alerts. */
export const SUPER_ADMIN_ALERTS_KEY = 'hostel-markaz-super-admin-alerts'
export const SUPER_ADMIN_ALERTS_EVENT = `${SUPER_ADMIN_ALERTS_KEY}-updated`

function readAlerts() {
  try {
    const raw = localStorage.getItem(SUPER_ADMIN_ALERTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function isExpired(item, now = new Date()) {
  if (!item?.expiryDate) return false
  const expiry = new Date(item.expiryDate)
  if (Number.isNaN(expiry.getTime())) return false
  expiry.setHours(23, 59, 59, 999)
  return now > expiry
}

function matchesThisAdmin(item) {
  if (item.targetAudience === 'All Admins') return true
  if (item.targetAudience !== 'Specific Hostel') return false
  if (item.targetAdminHostelId && item.targetAdminHostelId === ADMIN_HOSTEL.id) return true
  const name = String(item.targetHostelName || '').toLowerCase()
  return name.includes('sunrise') && ADMIN_HOSTEL.id === 'hst-sunrise'
}

/**
 * Published Super Admin alerts visible to this hostel admin.
 */
export function getAlertsForAdmin() {
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  return readAlerts()
    .filter((item) => {
      if (item.status !== 'Published') return false
      if (isExpired(item, new Date())) return false

      const publish = item.publishDate ? new Date(item.publishDate) : null
      if (publish && !Number.isNaN(publish.getTime())) {
        publish.setHours(0, 0, 0, 0)
        if (publish > now) return false
      }

      return matchesThisAdmin(item)
    })
    .sort((a, b) => String(b.publishDate || '').localeCompare(String(a.publishDate || '')))
}

export function formatAlertDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
