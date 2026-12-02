/**
 * DEMO authentication only for Hostel Admin.
 * Not production-secure. Replace with shared backend auth (hashed passwords + HTTP-only cookies).
 * Admin accounts must be created by Super Admin and assigned to a specific hostel.
 */

import { ADMIN_HOSTEL } from '../constants/adminConfig'
import { APP_ROLE, ROLES } from '../constants/roles'
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from '../data/settings'

export const AUTH_STORAGE_KEY = 'hostel-markaz-admin-auth-v1'
export const ADMIN_USERS_KEY = 'hostel-markaz-admin-users-v1'
export const RESET_STORAGE_KEY = 'hostel-markaz-admin-reset-v1'
export const AUTH_EVENT = 'hostel-markaz-admin-auth-updated'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DEMO_ADMIN = {
  id: 'admin-001',
  name: 'Admin User',
  email: 'admin.sunrise@hostelmarkaz.com',
  // Demo only — never store plaintext passwords in production.
  password: 'Admin@123',
  role: ROLES.ADMIN,
  hostelId: ADMIN_HOSTEL.id,
  hostelName: ADMIN_HOSTEL.name,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function emitAuthChange() {
  window.dispatchEvent(new CustomEvent(AUTH_EVENT))
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function normalizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase()
}

function publicUser(user) {
  if (!user) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || ROLES.ADMIN,
    hostelId: user.hostelId,
    hostelName: user.hostelName,
  }
}

function ensureSeedAdmins(users) {
  if (!Array.isArray(users) || users.length === 0) return [DEMO_ADMIN]
  const next = users.map((user) => ({
    ...user,
    role: user.role || ROLES.ADMIN,
    hostelId: user.hostelId || ADMIN_HOSTEL.id,
    hostelName: user.hostelName || ADMIN_HOSTEL.name,
  }))
  const hasDemo = next.some((user) => normalizeEmail(user.email) === DEMO_ADMIN.email)
  return hasDemo ? next : [DEMO_ADMIN, ...next]
}

export function getAdmins() {
  const users = readJson(ADMIN_USERS_KEY, null)
  const next = ensureSeedAdmins(users)
  if (JSON.stringify(users) !== JSON.stringify(next)) {
    localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(next))
  }
  return next
}

function saveAdmins(users) {
  localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(users))
}

export function isValidEmail(email) {
  return EMAIL_RE.test(String(email || '').trim())
}

export function getStoredSession() {
  const session = readJson(AUTH_STORAGE_KEY, null)
  if (!session?.userId || session.role !== ROLES.ADMIN) return null
  return session
}

export function getCurrentUser() {
  const session = getStoredSession()
  if (!session) return null
  const user = getAdmins().find((item) => item.id === session.userId)
  if (!user) return null
  return publicUser(user)
}

export function isAuthenticated() {
  return Boolean(getCurrentUser())
}

export function login({ email, password, remember = true }) {
  void remember
  const normalizedEmail = normalizeEmail(email)
  const trimmedPassword = String(password || '')

  if (!normalizedEmail) return { ok: false, error: 'Email is required', field: 'email' }
  if (!isValidEmail(normalizedEmail)) {
    return { ok: false, error: 'Enter a valid email', field: 'email' }
  }
  if (!trimmedPassword) return { ok: false, error: 'Password is required', field: 'password' }

  const user = getAdmins().find((item) => normalizeEmail(item.email) === normalizedEmail)
  if (!user) {
    return { ok: false, error: 'No Admin account found with this email', field: 'email' }
  }
  if ((user.role || ROLES.ADMIN) !== ROLES.ADMIN) {
    return { ok: false, error: 'Unauthorized role for Admin panel' }
  }
  if (user.password !== trimmedPassword) {
    return { ok: false, error: 'Incorrect password', field: 'password' }
  }

  const session = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: APP_ROLE,
    hostelId: user.hostelId,
    hostelName: user.hostelName,
    loggedInAt: new Date().toISOString(),
  }
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  seedSettingsFromUser(publicUser(user))
  emitAuthChange()
  return { ok: true, session, user: publicUser(user) }
}

export function seedSettingsFromUser(user) {
  if (!user) return
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          ...DEFAULT_SETTINGS,
          fullName: user.name || DEFAULT_SETTINGS.fullName,
          email: user.email || DEFAULT_SETTINGS.email,
        }),
      )
      window.dispatchEvent(new CustomEvent('hostel-markaz-admin-settings-updated'))
      return
    }
    const current = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
    const needsProfile = !String(current.fullName || '').trim() || !String(current.email || '').trim()
    if (!needsProfile) return
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        ...current,
        fullName: String(current.fullName || '').trim() || user.name || DEFAULT_SETTINGS.fullName,
        email: String(current.email || '').trim() || user.email || DEFAULT_SETTINGS.email,
      }),
    )
    window.dispatchEvent(new CustomEvent('hostel-markaz-admin-settings-updated'))
  } catch {
    // ignore settings seed errors
  }
}

export function updateAuthUserProfile({ name, email }) {
  const session = getStoredSession()
  if (!session) return { ok: false, error: 'Not authenticated' }

  const trimmedName = String(name || '').trim()
  const trimmedEmail = normalizeEmail(email)
  if (!trimmedName) return { ok: false, error: 'Name is required', field: 'fullName' }
  if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
    return { ok: false, error: 'Enter a valid email', field: 'email' }
  }

  const users = getAdmins()
  const index = users.findIndex((item) => item.id === session.userId)
  if (index < 0) return { ok: false, error: 'Account not found' }

  const nextUsers = [...users]
  nextUsers[index] = {
    ...nextUsers[index],
    name: trimmedName,
    email: trimmedEmail,
  }
  saveAdmins(nextUsers)

  const nextSession = {
    ...session,
    name: trimmedName,
    email: trimmedEmail,
  }
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession))
  emitAuthChange()
  return { ok: true }
}

export function requestPasswordReset(email) {
  const normalizedEmail = normalizeEmail(email)
  if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
    return { ok: false, error: 'Enter a valid email' }
  }

  const user = getAdmins().find((item) => normalizeEmail(item.email) === normalizedEmail)
  const token = `admin-reset-${Date.now().toString(36)}`
  if (user) {
    localStorage.setItem(
      RESET_STORAGE_KEY,
      JSON.stringify({
        token,
        email: user.email,
        expiresAt: Date.now() + 1000 * 60 * 30,
      }),
    )
  }

  return {
    ok: true,
    demoToken: user ? token : null,
    message:
      'If this email is registered, a password reset link would be sent. Demo reset UI is available when the account exists.',
  }
}

export function resetPasswordWithToken({ token, password }) {
  const trimmedPassword = String(password || '')
  if (!token) return { ok: false, error: 'Reset token is required' }
  if (trimmedPassword.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters', field: 'password' }
  }

  const payload = readJson(RESET_STORAGE_KEY, null)
  if (!payload?.token || payload.token !== token) {
    return { ok: false, error: 'Invalid or expired reset token' }
  }
  if (payload.expiresAt && Date.now() > payload.expiresAt) {
    localStorage.removeItem(RESET_STORAGE_KEY)
    return { ok: false, error: 'Reset token has expired' }
  }

  const users = getAdmins()
  const index = users.findIndex((item) => normalizeEmail(item.email) === normalizeEmail(payload.email))
  if (index < 0) return { ok: false, error: 'Account not found' }

  const next = [...users]
  next[index] = { ...next[index], password: trimmedPassword }
  saveAdmins(next)
  localStorage.removeItem(RESET_STORAGE_KEY)
  return { ok: true }
}

export function changePassword({ currentPassword, newPassword }) {
  const session = getStoredSession()
  if (!session) return { ok: false, error: 'Not authenticated' }

  const users = getAdmins()
  const index = users.findIndex((item) => item.id === session.userId)
  if (index < 0) return { ok: false, error: 'Account not found' }
  if (users[index].password !== currentPassword) {
    return { ok: false, error: 'Current password is incorrect', field: 'currentPassword' }
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters', field: 'newPassword' }
  }

  const next = [...users]
  next[index] = { ...next[index], password: newPassword }
  saveAdmins(next)
  return { ok: true }
}

/** Hostel scoping helper for future API / local filters. */
export function assertAssignedHostel(session, hostelId) {
  return Boolean(session?.hostelId && session.hostelId === hostelId)
}

export function logout() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  emitAuthChange()
}
