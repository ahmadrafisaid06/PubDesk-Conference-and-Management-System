import { resolveApiUrl } from './api'

export type AuthRole = 'author' | 'reviewer' | 'admin'

export interface AuthUser {
  id?: number
  name: string
  email: string
  institution?: string
  role: AuthRole
}

export interface AuthSession {
  user: AuthUser
  token: string
  remember: boolean
}

const AUTH_SESSION_PREFIX = 'pubdesk_auth_session_v1_'

export function detectPortalRole(): AuthRole {
  if (typeof window === 'undefined') return 'author'
  const path = window.location.pathname.toLowerCase()
  if (path.endsWith('/admin.html') || path.includes('/admin')) return 'admin'
  if (path.endsWith('/reviewer.html') || path.includes('/reviewer')) return 'reviewer'
  return 'author'
}

function getStorageKey(role: AuthRole): string {
  return `${AUTH_SESSION_PREFIX}${role}`
}

export function getSavedAuthSession(role: AuthRole = detectPortalRole()): AuthSession | null {
  try {
    const key = getStorageKey(role)
    const rawSession = sessionStorage.getItem(key)
    const rawLocal = localStorage.getItem(key)
    const raw = rawSession || rawLocal
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthSession
    if (!parsed?.user?.email || !parsed?.user?.role || !parsed?.token) return null
    if (parsed.user.role !== role) return null
    return parsed
  } catch {
    return null
  }
}

export function saveAuthSession(session: AuthSession): void {
  try {
    const role = session.user.role
    const key = getStorageKey(role)
    const serialized = JSON.stringify(session)
    if (session.remember) {
      localStorage.setItem(key, serialized)
      sessionStorage.removeItem(key)
    } else {
      sessionStorage.setItem(key, serialized)
      localStorage.removeItem(key)
    }
  } catch {
    // ignore storage errors
  }
}

export function updateSavedAuthUser(partial: Partial<AuthUser>, role: AuthRole = detectPortalRole()): void {
  const existing = getSavedAuthSession(role)
  if (!existing) return
  saveAuthSession({
    ...existing,
    user: { ...existing.user, ...partial },
  })
}

export function clearSavedAuthSession(role?: AuthRole): void {
  try {
    const targetRole = role || detectPortalRole()
    const key = getStorageKey(targetRole)
    sessionStorage.removeItem(key)
    localStorage.removeItem(key)
    if (targetRole === 'reviewer') {
      sessionStorage.removeItem('pubdesk_reviewer_view_state_v1')
    } else if (targetRole === 'admin') {
      sessionStorage.removeItem('pubdesk_admin_view_state_v1')
    } else {
      sessionStorage.removeItem('pubdesk_main_view_state_v1')
    }
  } catch {
    // ignore storage errors
  }
}

export function getAuthHeaders(role: AuthRole = detectPortalRole()): Record<string, string> {
  const session = getSavedAuthSession(role)
  if (!session?.token) return {}
  return { Authorization: `Bearer ${session.token}` }
}

export function appendAuthTokenToUrl(url: string, role: AuthRole = detectPortalRole()): string {
  const resolved = resolveApiUrl(url)
  const session = getSavedAuthSession(role)
  if (!session?.token) return resolved
  const sep = resolved.includes('?') ? '&' : '?'
  return `${resolved}${sep}token=${encodeURIComponent(session.token)}`
}
