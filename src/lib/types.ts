export type Role = 'visitor' | 'student' | 'teacher' | 'school' | 'parent' | 'moderator' | 'admin'

export interface Attempt {
  id: string
  testId: string
  title: string
  at: number
  durationSec: number
  answers: Record<string, string>
  score: number
  total: number
  chapterId?: string
}

export interface Note {
  id: string
  title: string
  body: string
  tags: string[]
  createdAt: number
  updatedAt: number
  pinned: boolean
}

export interface Assignment {
  id: string
  title: string
  chapterId?: string
  lessonId?: string
  dueDate: string
  createdAt: number
}

export interface Team {
  id: string
  name: string
  code: string
  memberIds: string[]
  goal: number
  createdAt: number
}

export interface Announcement {
  id: string
  text: string
  at: number
}

export interface StudySession {
  id: string
  startedAt: number
  endedAt: number
  minutes: number
  mode: 'focus' | 'review'
}

export interface AppState {
  attempts: Attempt[]
  notes: Note[]
  sessions: StudySession[]
  completedLessons: string[]
  assignments: Assignment[]
  announcements: Announcement[]
  teams: Team[]
  lastVisit: number
}

export interface Settings {
  fontScale: number
  reduceMotion: boolean
  soundEnabled: boolean
  role: Role
}
