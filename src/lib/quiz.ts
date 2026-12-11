import { questions, type Question } from '../data/questions'
import type { Attempt } from './types'
import { uid } from './storage'

export interface TestFilters {
  chapterId?: string
  lessonId?: string
  difficulty?: 1 | 2 | 3
  type?: 'all' | 'mc' | 'numeric'
  count: number
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
}

export function normalize(value: unknown): string {
  if (typeof value === 'number') return String(value)
  if (value == null) return ''
  return toLatinDigits(String(value)).replace(/\s+/g, '').replace(/[،,]/g, '.').toLowerCase()
}

function parseNumeric(value: string): number | null {
  const normalized = normalize(value)
  const fraction = normalized.match(/^(-?\d+)\/(\d+)$/)
  if (fraction) {
    const denominator = Number(fraction[2])
    if (!denominator) return null
    return Number(fraction[1]) / denominator
  }
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

export function isCorrect(question: Question, answer: unknown): boolean {
  if (question.type === 'mc') {
    return Number(answer) === question.answer
  }
  const expected = normalize(question.answer)
  const actual = normalize(answer)
  if (actual === expected) return true
  const expectedNumber = parseNumeric(expected)
  const actualNumber = parseNumeric(actual)
  if (expectedNumber != null && actualNumber != null) {
    return Math.abs(expectedNumber - actualNumber) <= Math.max(1e-6, Math.abs(expectedNumber) * 1e-6)
  }
  return false
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
  }
  return copy
}

export function buildTest(filters: TestFilters): Question[] {
  let pool = questions.filter((question) => {
    if (filters.chapterId && question.chapterId !== filters.chapterId) return false
    if (filters.lessonId && question.lessonId !== filters.lessonId) return false
    if (filters.difficulty && question.difficulty !== filters.difficulty) return false
    if (filters.type === 'mc' && question.type !== 'mc') return false
    if (filters.type === 'numeric' && question.type !== 'numeric') return false
    return true
  })
  if (!pool.length) {
    pool = questions.filter((question) => {
      if (filters.chapterId && question.chapterId !== filters.chapterId) return false
      return true
    })
  }
  pool = shuffle(pool)
  return pool.slice(0, Math.min(filters.count, pool.length))
}

export interface QuizResult {
  attempt: Attempt
  answers: Record<string, string>
  correctCount: number
  total: number
}

export function createAttempt(test: Question[], answers: Record<string, string>, durationSec: number, title: string): QuizResult {
  let correctCount = 0
  for (const question of test) {
    if (isCorrect(question, answers[question.id])) correctCount += 1
  }
  const attempt: Attempt = {
    id: uid('attempt'),
    testId: test.map((question) => question.id).join(','),
    title,
    at: Date.now(),
    durationSec,
    answers,
    score: correctCount,
    total: test.length,
    chapterId: test[0]?.chapterId,
  }
  return { attempt, answers, correctCount, total: test.length }
}

export function attemptPercent(attempt: Attempt): number {
  if (!attempt.total) return 0
  return Math.round((attempt.score / attempt.total) * 100)
}

export function recentAttempts(attempts: Attempt[], count = 5): Attempt[] {
  return [...attempts].sort((a, b) => b.at - a.at).slice(0, count)
}

export function attemptsByChapter(attempts: Attempt[], chapterId: string): Attempt[] {
  return attempts.filter((attempt) => attempt.chapterId === chapterId)
}

export function buildTestFromQuestions(ids: string[]): Question[] {
  return shuffle(ids.map((id) => questions.find((question) => question.id === id)).filter((question): question is Question => Boolean(question)))
}
