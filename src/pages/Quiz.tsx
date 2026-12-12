import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { buildTest, buildTestFromQuestions, createAttempt, isCorrect } from '../lib/quiz'
import type { Question } from '../data/questions'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, MathInline, ProgressBar, SectionHead } from '../components/UI'
import { formatDuration } from '../lib/storage'
import type { Attempt } from '../lib/types'
import { backendConfigured, getSession, recordAttempt } from '../lib/backend'

const COUNT_OPTIONS = [5, 10, 15]

export function Quiz() {
  const { update } = useAppState()
  const [chapterId, setChapterId] = useState('all')
  const [lessonId, setLessonId] = useState('all')
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 'all'>('all')
  const [type, setType] = useState<'all' | 'mc' | 'numeric'>('all')
  const [count, setCount] = useState(10)
  const [timed, setTimed] = useState(false)

  const [session, setSession] = useState<{
    questions: Question[]
    answers: Record<string, string>
    current: number
    startedAt: number
    seconds: number
    finished: boolean
    attemptId?: string
  } | null>(null)

  const chapterLessons = useMemo(
    () => (chapterId === 'all' ? [] : chapters.find((chapter) => chapter.id === chapterId)?.lessons ?? []),
    [chapterId],
  )

  useEffect(() => {
    if (lessonId !== 'all' && !chapterLessons.some((lesson) => lesson.id === lessonId)) setLessonId('all')
  }, [chapterId, chapterLessons, lessonId])

  useEffect(() => {
    if (!session || session.finished) return
    const timer = window.setInterval(() => setSession((previous) => (previous ? { ...previous, seconds: previous.seconds + 1 } : previous)), 1000)
    return () => window.clearInterval(timer)
  }, [session])

  useEffect(() => {
    if (!session || session.finished || !timed || session.seconds < 1200) return
    const title = `آزمون ${chapters.find((chapter) => chapter.id === session.questions[0]?.chapterId)?.title ?? ''}`.trim()
    const result = createAttempt(session.questions, session.answers, session.seconds, title)
    setSession({ ...session, finished: true })
    update((previous) => ({ ...previous, attempts: [result.attempt, ...previous.attempts] }))
    persistAttempt(result.attempt)
  }, [session, timed, update])

  const start = () => {
    const test = buildTest({ chapterId: chapterId === 'all' ? undefined : chapterId, lessonId: lessonId === 'all' ? undefined : lessonId, difficulty: difficulty === 'all' ? undefined : difficulty, type, count })
    if (!test.length) return
    setSession({ questions: test, answers: {}, current: 0, startedAt: Date.now(), seconds: 0, finished: false })
  }

  function persistAttempt(attempt: Attempt) {
    if (!backendConfigured || !getSession() || !session) return
    const question = session.questions[0]
    if (!question?.lessonId) return
    void recordAttempt({
      lessonId: question.lessonId,
      chapterId: question.chapterId,
      score: attempt.score,
      total: attempt.total,
    }).catch(() => {})
  }

  const finish = () => {
    if (!session || session.finished) return
    const chapterTitle = chapters.find((chapter) => chapter.id === session.questions[0]?.chapterId)?.title
    const result = createAttempt(session.questions, session.answers, session.seconds, chapterTitle ? `آزمون ${chapterTitle}` : 'آزمون')
    setSession({ ...session, finished: true, attemptId: result.attempt.id })
    update((previous) => ({ ...previous, attempts: [result.attempt, ...previous.attempts] }))
    persistAttempt(result.attempt)
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-4xl">
        <SectionHead eyebrow="تمرین" title="ساخت آزمون خودت" description="مباحث، سطح دشواری و تعداد سؤال را انتخاب کن. پاسخ‌ها بلافاصله با توضیح نشان داده می‌شوند." />
        <Card className="p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="field-label">فصل</span>
              <select
                className="select"
                value={chapterId}
                onChange={(event) => setChapterId(event.target.value)}
              >
                <option value="all">همه‌ی فصل‌ها</option>
                {chapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>{chapter.number}. {chapter.title}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">درس</span>
              <select
                className="select"
                value={lessonId}
                onChange={(event) => setLessonId(event.target.value)}
                disabled={chapterId === 'all'}
              >
                <option value="all">همه‌ی درس‌ها</option>
                {chapterLessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="field-label">سطح دشواری</span>
              <select className="select" value={difficulty} onChange={(event) => setDifficulty(event.target.value as 1 | 2 | 3 | 'all')}>
                <option value="all">ترکیبی</option>
                <option value={1}>۱ · مقدماتی</option>
                <option value={2}>۲ · متوسط</option>
                <option value={3}>۳ · پیشرفته</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">نوع سؤال</span>
              <select className="select" value={type} onChange={(event) => setType(event.target.value as 'all' | 'mc' | 'numeric')}>
                <option value="all">ترکیبی</option>
                <option value="mc">چندگزینه‌ای</option>
                <option value="numeric">عددی/نوشتاری</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">تعداد سؤال</span>
              <select className="select" value={count} onChange={(event) => setCount(Number(event.target.value))}>
                {COUNT_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option} سؤال</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 sm:col-span-2">
              <input type="checkbox" className="accent-primary" checked={timed} onChange={(event) => setTimed(event.target.checked)} />
              <span>
                <span className="block text-sm font-semibold">حالت زمان‌دار</span>
                <span className="block text-xs text-muted">۲۰ دقیقه برای کل آزمون؛ با پایان زمان، آزمون خودکار تحویل داده می‌شود.</span>
              </span>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="primary" className="!px-5 !py-3" onClick={start}>
              شروع آزمون
            </Button>
            <Link to="/diagnostic">
              <Button variant="ghost">به‌جای ساخت دستی، آزمون تشخیصی</Button>
            </Link>
          </div>
        </Card>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { title: 'بازخورد فوری', text: 'توضیح پاسخ در پایان هر آزمون، نه فقط نمره.' },
            { title: 'تحلیل خطا', text: 'می‌بینی کدام مبحث و کدام سؤال را گم کردی.' },
            { title: 'آزمون دوباره', text: 'تکرار همان آزمون یا فقط سؤال‌های نادرست.' },
          ].map((item) => (
            <Card key={item.title} className="p-4">
              <p className="text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{item.text}</p>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!session || !session.questions.length) return null
  const question = session.questions[session.current]
  const answeredCount = Object.keys(session.answers).length

  if (session.finished) {
    const correctCount = session.questions.filter((item) => isCorrect(item, session.answers[item.id])).length
    const percent = Math.round((correctCount / session.questions.length) * 100)
    const wrongIds = session.questions.filter((item) => !isCorrect(item, session.answers[item.id])).map((item) => item.id)
    return (
      <div className="mx-auto max-w-4xl">
        <SectionHead eyebrow="پایان آزمون" title="بررسی پاسخ‌ها" description={`مدت: ${formatDuration(session.seconds)} · ${session.questions.length} سؤال`} />
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            <div className="text-center sm:text-right">
              <p className="text-xs font-bold text-muted">نمره</p>
              <p className="text-4xl font-black">{percent}<span className="text-xl text-muted">٪</span></p>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-lg font-bold">
                {percent === 100 ? 'همه‌ی پاسخ‌ها درست بود.' : percent >= 70 ? 'عمل خوبی بود.' : 'فرصت برای یادگیری بیشتر'}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted">
                {percent === 100
                  ? 'برای پیشرفت بیشتر، سطح دشواری را بالا ببر یا آزمون فصل بعد را امتحان کن.'
                  : percent >= 70
                    ? 'خطاهای باقی‌مانده را مرور کن؛ معمولاً یک الگوی مشترک پشت آن‌ها هست.'
                    : 'برای هر سؤال نادرست، توضیح را بخوان و درس مربوط را دوباره مرور کن.'}
              </p>
            </div>
            <Badge tone={percent >= 70 ? 'mint' : 'accent'}>{correctCount} از {session.questions.length} درست</Badge>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="stat"><div className="stat-value">{correctCount}</div><div className="stat-label">پاسخ‌های درست</div></div>
            <div className="stat"><div className="stat-value">{wrongIds.length}</div><div className="stat-label">پاسخ‌های نادرست</div></div>
            <div className="stat"><div className="stat-value">{formatDuration(session.seconds)}</div><div className="stat-label">زمان مشارکت</div></div>
          </div>
        </Card>

        <SectionHead title="تحلیل هر سؤال" description="برای هر سؤال، گزینه‌ی درست و توضیحش را ببین." />
        <div className="space-y-3">
          {session.questions.map((item, index) => {
            const userAnswer = session.answers[item.id]
            const correct = isCorrect(item, userAnswer)
            return (
              <Card key={item.id} className={`p-5 ${correct ? '' : 'border-accent/40'}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex-none rounded-full px-2.5 py-1 text-[11px] font-bold ${correct ? 'bg-mint-soft text-mint' : 'bg-accent-soft text-accent'}`}>
                    {correct ? 'درست' : 'نادرست'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-muted">{index + 1}. {item.topic}</p>
                    <p className="mt-1 text-sm leading-6">
                      <MathInline>{item.prompt}</MathInline>
                    </p>
                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <div className="rounded-xl bg-surface-2 p-3">
                        <p className="text-[11px] font-bold text-muted">پاسخ تو</p>
                        <p className="mt-0.5 font-semibold">
                          {userAnswer
                            ? item.type === 'mc'
                              ? <MathInline>{String(item.options?.[Number(userAnswer)] ?? '')}</MathInline>
                              : <MathInline>{userAnswer}</MathInline>
                            : '—'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-mint-soft p-3">
                        <p className="text-[11px] font-bold text-mint">پاسخ درست</p>
                        <p className="mt-0.5 font-semibold">
                          {item.type === 'mc' ? <MathInline>{String(item.options?.[Number(item.answer)] ?? '')}</MathInline> : <MathInline>{String(item.answer)}</MathInline>}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-ink-soft">{item.explanation}</p>
                    <p className="mt-2 text-xs text-muted">راهنما: {item.hint}</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {wrongIds.length ? (
            <Button variant="accent" onClick={() => setSession({ questions: buildTestFromQuestions(wrongIds), answers: {}, current: 0, startedAt: Date.now(), seconds: 0, finished: false })}>
              فقط سؤال‌های نادرست را دوباره
            </Button>
          ) : null}
          <Link to="/curriculum">
            <Button variant="ghost">مرور درس‌های مرتبط</Button>
          </Link>
          <Button variant="ghost" onClick={() => setSession(null)}>
            آزمون جدید
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-sm font-semibold text-muted hover:text-ink">
          ← خروج از آزمون
        </Link>
        <div className="flex items-center gap-3">
          {timed ? (
            <span className={`timer-pill ${session.seconds > 1200 ? 'urgent' : ''}`}>
              ⏱ {formatDuration(session.seconds)}
            </span>
          ) : null}
          <span className="text-sm text-muted">سؤال {session.current + 1} از {session.questions.length}</span>
        </div>
      </div>
      <ProgressBar value={((session.current + 1) / session.questions.length) * 100} />

      <Card className="p-6 sm:p-8">
        <p className="text-xs font-bold text-muted">{question.topic}</p>
        <h2 className="mt-2 text-lg leading-8 sm:text-xl">
          <MathInline>{question.prompt}</MathInline>
        </h2>
        {question.type === 'mc' ? (
          <div className="mt-6 grid gap-3">
            {question.options?.map((option, index) => {
              const selected = session.answers[question.id] === String(index)
              return (
                <button
                  key={option}
                  onClick={() => setSession((previous) => (previous ? { ...previous, answers: { ...previous.answers, [question.id]: String(index) } } : previous))}
                  className={`option ${selected ? 'selected' : ''}`}
                  aria-pressed={selected}
                >
                  <span className="letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text"><MathInline>{option}</MathInline></span>
                </button>
              )
            })}
          </div>
        ) : (
          <input
            className="mt-5 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-right text-lg focus:border-primary focus:bg-surface"
            placeholder="پاسخ را بنویس"
            value={session.answers[question.id] ?? ''}
            onChange={(event) => setSession((previous) => (previous ? { ...previous, answers: { ...previous.answers, [question.id]: event.target.value } } : previous))}
            aria-label="پاسخ"
            autoFocus
          />
        )}
        <p className="mt-4 text-xs text-muted">پاسخ‌ها در حافظه‌ی این دستگاه نگه‌داری می‌شوند و پس از تحویل در گزارش شما ثبت می‌شوند.</p>
      </Card>

      <div className="mt-4 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => setSession((previous) => (previous ? { ...previous, current: Math.max(0, previous.current - 1) } : previous))} disabled={session.current === 0}>
          ← قبلی
        </Button>
        <div className="flex flex-wrap gap-2">
          {session.questions.map((item, index) => (
            <button
              key={item.id}
              onClick={() => setSession((previous) => (previous ? { ...previous, current: index } : previous))}
              className={`h-3 w-3 rounded-full transition ${index === session.current ? 'bg-primary' : session.answers[item.id] != null ? 'bg-mint/60' : 'bg-line'}`}
              aria-label={`رفتن به سؤال ${index + 1}`}
            />
          ))}
        </div>
        <Button variant="primary" onClick={finish} disabled={answeredCount === 0}>
          تحویل آزمون
        </Button>
      </div>
    </div>
  )
}
