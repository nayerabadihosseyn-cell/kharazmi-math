/**
 * لایه‌ی اختیاری پشتیبان (Supabase REST + Auth).
 *
 * سایت بدون تنظیم این فایل کاملاً کار می‌کند (حالت محلی/آفلاین): هیچ درخواستی
 * به سرور ارسال نمی‌شود و صفحه‌ها با داده‌های محلی همین مرورگر پر می‌شوند.
 * برای فعال‌سازی قابلیت‌های آنلاین، این دو متغیر را در محیط بیلد تنظیم کنید:
 *
 *   VITE_SUPABASE_URL=https://<project>.supabase.co
 *   VITE_SUPABASE_ANON_KEY=<anon-key>
 *
 * کلید anon کلید عمومی است (برای همین به آن نیاز داریم)، اما دسترسی به داده
 * با سیاست‌های ردیفی (RLS) روی هر جدول محدود می‌شود؛ طرح جدول‌ها و سیاست‌ها
 * در supabase/schema.sql را ببینید. کلید service_role هرگز در این فایل یا در
 * کد فرانت‌اند قرار نمی‌گیرد؛ درخواست‌های مدیریتی باید از سمت سرور یا
 * توابع PostgreSQL انجام شوند.
 */

export interface BackendSession {
  accessToken: string
  refreshToken?: string
  email: string
}

export interface ClassRow {
  id: string
  name: string
  grade: string | null
  term: string | null
  teacherId: string
}

export interface AssignmentRow {
  id: string
  classId: string
  title: string
  instructions: string | null
  dueAt: string | null
  createdAt: string
}

export interface AnnouncementRow {
  id: string
  classId: string
  title: string
  body: string | null
  createdAt: string
}

export interface TeamRow {
  id: string
  classId: string | null
  name: string
  goal: string | null
  createdBy: string
}

export interface AttemptRow {
  id: string
  userId: string
  lessonId: string
  chapterId: string | null
  score: number
  total: number
  createdAt: string
}

export interface LeaderboardEntry {
  name: string
  attempts: number
  correct: number
  total: number
  accuracy: number
}

export interface ProgressEntry {
  chapterId: string
  attempts: number
  correct: number
  total: number
  accuracy: number
}

const SESSION_KEY = 'riyazhiyar:session'
const url = import.meta.env?.VITE_SUPABASE_URL
const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY

export const backendConfigured = Boolean(url && anonKey)

function baseUrl(): string {
  return (url as string).replace(/\/$/, '')
}

/* -------------------------------------------------------------------------- */
/*                                  جلسه (Session)                            */
/* -------------------------------------------------------------------------- */

function readSession(): BackendSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<BackendSession>
    return parsed.accessToken ? (parsed as BackendSession) : null
  } catch {
    return null
  }
}

export function getSession(): BackendSession | null {
  return readSession()
}

function saveSession(session: BackendSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    /* ذخیره‌ی جلسه ممکن نیست؛ درخواست‌های کوتاه‌عمر همچنان کار می‌کنند */
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* nothing */
  }
}

function currentUserId(): string | null {
  const session = readSession()
  if (!session) return null
  try {
    const payload = session.accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const data = JSON.parse(atob(payload)) as { sub?: string }
    return data.sub ?? null
  } catch {
    return null
  }
}

/* -------------------------------------------------------------------------- */
/*                                  درخواست‌ها                              */
/* -------------------------------------------------------------------------- */

function headers(extra: Record<string, string> = {}): HeadersInit {
  const token = readSession()?.accessToken
  return {
    apikey: anonKey as string,
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl()}/rest/v1/${path}`, {
    ...init,
    headers: headers((init.headers as Record<string, string> | undefined) ?? {}),
  })
  if (!response.ok) {
    throw new Error(`درخواست به ${path} ناموفق بود (${response.status})`)
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/* -------------------------------------------------------------------------- */
/*                                  ورود و ثبت‌نام                          */
/* -------------------------------------------------------------------------- */

export async function signIn(email: string, password: string): Promise<BackendSession> {
  const response = await fetch(`${baseUrl()}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), password }),
  })
  if (!response.ok) {
    throw new Error('ایمیل یا رمز عبور درست نیست.')
  }
  const data = (await response.json()) as {
    access_token?: string
    refresh_token?: string
    user?: { email?: string }
  }
  if (!data.access_token) throw new Error('جلسه‌ی ورود ایجاد نشد.')
  const session: BackendSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    email: data.user?.email ?? email.trim(),
  }
  saveSession(session)
  return session
}

export async function signUp(email: string, password: string, username: string): Promise<BackendSession> {
  const response = await fetch(`${baseUrl()}/auth/v1/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim(),
      password,
      data: { username: username.trim() },
    }),
  })
  if (!response.ok) {
    throw new Error('ثبت‌نام انجام نشد؛ ایمیل ممکن است قبلاً ثبت شده باشد.')
  }
  const data = (await response.json()) as { access_token?: string; user?: { email?: string } }
  if (!data.access_token) {
    throw new Error('حساب ساخته شد، اما جلسه‌ی ورود صادر نشد. لطفاً راهنمای راه‌اندازی Supabase را بررسی کنید.')
  }
  const session: BackendSession = { accessToken: data.access_token, email: data.user?.email ?? email.trim() }
  saveSession(session)
  await saveProfile(username, username)
  return session
}

export async function signOut(): Promise<void> {
  clearSession()
}

/* -------------------------------------------------------------------------- */
/*                                  پروفایل                                  */
/* -------------------------------------------------------------------------- */

export async function saveProfile(username: string, displayName: string): Promise<void> {
  const id = currentUserId()
  if (!backendConfigured || !id) return
  await fetch(`${baseUrl()}/rest/v1/profiles?on_conflict=id`, {
    method: 'POST',
    headers: headers({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify({ id, username, display_name: displayName }),
  }).then((response) => {
    if (!response.ok) throw new Error(`ذخیره‌ی پروفایل ناموفق بود (${response.status})`)
  })
}

export async function currentRole(): Promise<string> {
  if (!backendConfigured || !readSession()) return ''
  const id = currentUserId()
  if (!id) return ''
  const rows = await request<Array<{ role: string }>>(`profiles?select=role&id=eq.${encodeURIComponent(id)}`)
  return rows[0]?.role ?? ''
}

/* -------------------------------------------------------------------------- */
/*                                   کلاس‌ها                                  */
/* -------------------------------------------------------------------------- */

export async function listClasses(): Promise<ClassRow[]> {
  if (!backendConfigured || !readSession()) return []
  return request<ClassRow[]>('classes?select=*&order=created_at.desc')
}

export async function createClass(name: string, grade?: string, term?: string): Promise<ClassRow> {
  if (!backendConfigured || !readSession()) throw new Error('اتصال پشتیبان فعال نیست.')
  return request<ClassRow>('classes', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ teacher_id: currentUserId(), name, grade: grade ?? null, term: term ?? null }),
  })
}

export async function enrollStudent(classId: string, studentId: string): Promise<void> {
  if (!backendConfigured || !readSession()) throw new Error('اتصال پشتیبان فعال نیست.')
  await request('enrollments', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ class_id: classId, student_id: studentId }),
  })
}

/* -------------------------------------------------------------------------- */
/*                                تکلیف و اطلاعیه                             */
/* -------------------------------------------------------------------------- */

export async function listAssignments(classId: string): Promise<AssignmentRow[]> {
  if (!backendConfigured || !readSession()) return []
  return request<AssignmentRow[]>(`assignments?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.desc`)
}

export async function createAssignment(
  classId: string,
  title: string,
  instructions: string,
  dueAt?: string | null,
): Promise<AssignmentRow> {
  if (!backendConfigured || !readSession()) throw new Error('اتصال پشتیبان فعال نیست.')
  return request<AssignmentRow>('assignments', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      class_id: classId,
      teacher_id: currentUserId(),
      title: title.trim(),
      instructions: instructions.trim(),
      due_at: dueAt ? new Date(dueAt).toISOString() : null,
    }),
  })
}

export async function listAnnouncements(classId: string): Promise<AnnouncementRow[]> {
  if (!backendConfigured || !readSession()) return []
  return request<AnnouncementRow[]>(`announcements?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.desc`)
}

export async function createAnnouncement(classId: string, title: string, body: string): Promise<AnnouncementRow> {
  if (!backendConfigured || !readSession()) throw new Error('اتصال پشتیبان فعال نیست.')
  return request<AnnouncementRow>('announcements', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ class_id: classId, teacher_id: currentUserId(), title: title.trim(), body: body.trim() }),
  })
}

/* -------------------------------------------------------------------------- */
/*                                     تیم‌ها                                  */
/* -------------------------------------------------------------------------- */

export async function listTeams(classId: string): Promise<TeamRow[]> {
  if (!backendConfigured || !readSession()) return []
  return request<TeamRow[]>(`teams?select=*&class_id=eq.${encodeURIComponent(classId)}&order=created_at.desc`)
}

export async function createTeam(classId: string, name: string, goal: string): Promise<TeamRow> {
  if (!backendConfigured || !readSession()) throw new Error('اتصال پشتیبان فعال نیست.')
  return request<TeamRow>('teams', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ class_id: classId, name: name.trim(), goal: goal.trim(), created_by: currentUserId() }),
  })
}

export async function joinTeam(teamId: string): Promise<void> {
  const id = currentUserId()
  if (!backendConfigured || !id) throw new Error('اتصال پشتیبان فعال نیست.')
  await request('team_members', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ team_id: teamId, user_id: id }),
  })
}

/* -------------------------------------------------------------------------- */
/*                                   آزمون‌ها                              */
/* -------------------------------------------------------------------------- */

export async function recordAttempt(input: {
  lessonId: string
  chapterId?: string
  score: number
  total: number
}): Promise<AttemptRow | null> {
  const id = currentUserId()
  if (!backendConfigured || !id) return null
  if (input.total <= 0 || input.score < 0 || input.score > input.total) return null
  return request<AttemptRow>('attempts', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      user_id: id,
      lesson_id: input.lessonId,
      chapter_id: input.chapterId ?? null,
      score: input.score,
      total: input.total,
    }),
  })
}

export async function listMyAttempts(limit = 20): Promise<AttemptRow[]> {
  const id = currentUserId()
  if (!backendConfigured || !id) return []
  return request<AttemptRow[]>(`attempts?select=*&user_id=eq.${encodeURIComponent(id)}&order=created_at.desc&limit=${limit}`)
}

export async function classLeaderboard(classId: string, limit = 10): Promise<LeaderboardEntry[]> {
  if (!backendConfigured || !readSession()) return []
  const response = await fetch(`${baseUrl()}/rest/v1/rpc/class_leaderboard`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ p_class_id: classId, p_limit: limit }),
  })
  if (!response.ok) throw new Error('خواندن جدول رتبه‌بندی ناموفق بود.')
  const data = (await response.json()) as LeaderboardEntry[]
  return Array.isArray(data) ? data : []
}

export async function studentProgress(studentId: string): Promise<ProgressEntry[]> {
  if (!backendConfigured || !readSession()) return []
  const response = await fetch(`${baseUrl()}/rest/v1/rpc/student_progress`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ p_student_id: studentId }),
  })
  if (!response.ok) throw new Error('خواندن پیشرفت ناموفق بود.')
  const data = (await response.json()) as ProgressEntry[]
  return Array.isArray(data) ? data : []
}

export async function listGuardianships(): Promise<Array<{ id: string; studentId: string; studentName: string | null; status: string }>> {
  if (!backendConfigured || !readSession()) return []
  const id = currentUserId()
  if (!id) return []
  const rows = await request<Array<{ id: string; student_id: string; status: string }>>(
    `guardianships?select=id,student_id,status&parent_id=eq.${encodeURIComponent(id)}&status=eq.approved`,
  )
  if (!rows.length) return []
  const students = await request<Array<{ id: string; display_name: string | null }>>(
    `profiles?select=id,display_name&id=in.(${rows.map((row) => `'${row.student_id}'`).join(',')})`,
  )
  const names = new Map(students.map((student) => [student.id, student.display_name ?? 'دانش‌آموز']))
  return rows.map((row) => ({
    id: row.id,
    studentId: row.student_id,
    studentName: names.get(row.student_id) ?? 'دانش‌آموز',
    status: row.status,
  }))
}
