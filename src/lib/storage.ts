import type { AppState, Note, Settings } from './types'

const KEY = 'riyazhiyar:v1'

const DEFAULT_STATE: AppState = {
  attempts: [],
  notes: [],
  sessions: [],
  completedLessons: [],
  assignments: [],
  announcements: [],
  teams: [],
  lastVisit: 0,
}

const DEFAULT_SETTINGS: Settings = {
  fontScale: 1,
  reduceMotion: false,
  soundEnabled: true,
  role: 'student',
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    const value = JSON.parse(raw)
    return value && typeof value === 'object' ? (value as T) : fallback
  } catch {
    return fallback
  }
}

export function loadState(): AppState {
  const stored = safeParse<Partial<AppState>>(localStorage.getItem(KEY), {})
  return {
    ...DEFAULT_STATE,
    ...stored,
    attempts: Array.isArray(stored.attempts) ? stored.attempts : [],
    notes: Array.isArray(stored.notes) ? stored.notes : [],
    sessions: Array.isArray(stored.sessions) ? stored.sessions : [],
    completedLessons: Array.isArray(stored.completedLessons) ? stored.completedLessons : [],
    assignments: Array.isArray(stored.assignments) ? stored.assignments : [],
    announcements: Array.isArray(stored.announcements) ? stored.announcements : [],
    teams: Array.isArray(stored.teams) ? stored.teams : [],
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, lastVisit: Date.now() }))
  } catch {
    // حالت گرفتگی ذخیره‌سازی (مثلاً حالت خصوصی) به‌صورت بی‌صدا نادیده گرفته می‌شود.
  }
}

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...safeParse(localStorage.getItem('riyazhiyar:settings'), DEFAULT_SETTINGS) }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem('riyazhiyar:settings', JSON.stringify(settings))
  } catch {
    /* ignore */
  }
}

export function createNote(input: { title: string; body: string; tags?: string[] }): Note {
  const now = Date.now()
  return {
    id: `n-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim() || 'یادداشت بدون عنوان',
    body: input.body,
    tags: input.tags ?? [],
    createdAt: now,
    updatedAt: now,
    pinned: false,
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function formatNumber(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: digits }).format(value)
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp))
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}
