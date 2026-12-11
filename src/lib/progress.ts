import type { Attempt } from './types'

export interface TopicStat {
  chapterId: string
  attempts: number
  best: number
  average: number
  trend: number[]
}

export function topicStats(attempts: Attempt[], chapterId: string): TopicStat {
  const list = attempts.filter((attempt) => attempt.chapterId === chapterId).sort((a, b) => a.at - b.at)
  const percentages = list.map((attempt) => (attempt.total ? (attempt.score / attempt.total) * 100 : 0))
  const best = percentages.length ? Math.max(...percentages) : 0
  const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0
  const trend = percentages.slice(-6)
  return { chapterId, attempts: list.length, best: Math.round(best), average: Math.round(average), trend }
}

export function overallMastery(attempts: Attempt[]): number {
  if (!attempts.length) return 0
  const latest = attempts
    .slice()
    .sort((a, b) => b.at - a.at)
    .slice(0, 8)
    .map((attempt) => (attempt.total ? (attempt.score / attempt.total) * 100 : 0))
  return Math.round(latest.reduce((sum, value) => sum + value, 0) / latest.length)
}

export function recentTrend(attempts: Attempt[], window = 6): number[] {
  return attempts
    .slice()
    .sort((a, b) => b.at - a.at)
    .slice(0, window)
    .reverse()
    .map((attempt) => (attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0))
}

export function suggestedNextChapter(chapterIds: string[], masteryByChapter: Record<string, number>): string | null {
  const ordered = chapterIds
    .map((id) => ({ id, mastery: masteryByChapter[id] ?? 0 }))
    .sort((a, b) => a.mastery - b.mastery)
  return ordered[0]?.id ?? null
}

export function totalStudyMinutes(sessions: { minutes: number }[]): number {
  return sessions.reduce((sum, session) => sum + session.minutes, 0)
}
