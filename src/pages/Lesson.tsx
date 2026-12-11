import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findLesson, lessonIndex } from '../data/curriculum'
import { buildTest, createAttempt, isCorrect } from '../lib/quiz'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, MathBlock, MathInline } from '../components/UI'

export function Lesson() {
  const { lessonId } = useParams()
  const { state, update } = useAppState()
  const [quickAnswers, setQuickAnswers] = useState<Record<string, string>>({})
  const [quickChecked, setQuickChecked] = useState(false)
  const [quickResult, setQuickResult] = useState<{ correct: number; total: number } | null>(null)

  const found = lessonId ? findLesson(lessonId) : null
  const quickQuestions = useMemo(() => (lessonId ? buildTest({ lessonId, count: 3 }) : []), [lessonId])

  if (!found) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="empty-state error-state">
          <div className="emoji" aria-hidden="true">🔎</div>
          <h3>درس موردنظر پیدا نشد</h3>
          <p>شاید نشانی عوض شده باشد. فهرست درس‌ها را باز کن.</p>
          <Button className="mt-4" onClick={() => (window.location.href = '/curriculum')}>
            رفتن به فهرست
          </Button>
        </div>
      </div>
    )
  }

  const { chapter, lesson } = found
  const currentIndex = lessonIndex(lesson.id)
  const prev = chapter.lessons[currentIndex - 1]
  const next = chapter.lessons[currentIndex + 1]
  const completed = state.completedLessons.includes(lesson.id)

  const markComplete = () => {
    if (completed) return
    update((previous) => ({
      ...previous,
      completedLessons: [...previous.completedLessons, lesson.id],
    }))
  }

  const checkQuick = () => {
    let correct = 0
    quickQuestions.forEach((question) => {
      if (question.type === 'mc') {
        if (Number(quickAnswers[question.id]) === question.answer) correct += 1
      } else if (quickAnswers[question.id] != null && isCorrect(question, quickAnswers[question.id])) {
        correct += 1
      }
    })
    setQuickResult({ correct, total: quickQuestions.length })
    setQuickChecked(true)
    const result = createAttempt(quickQuestions, quickAnswers, 0, `تمرین سریع: ${lesson.title}`)
    update((previous) => ({ ...previous, attempts: [result.attempt, ...previous.attempts] }))
  }

  return (
    <div>
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted" aria-label="مسیر">
        <Link to="/curriculum" className="hover:text-ink">درس‌ها</Link>
        <span aria-hidden="true">/</span>
        <Link to="/curriculum" className="hover:text-ink">فصل {chapter.number}: {chapter.title}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">{lesson.title}</span>
      </nav>

      <header className="mt-2 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={chapter.color}>{`فصل ${chapter.number}`}</Badge>
          <Badge tone="neutral">{lesson.duration}</Badge>
          {completed ? <Badge tone="mint">تکمیل‌شده</Badge> : null}
        </div>
        <h1 className="mt-3 text-2xl sm:text-3xl">{lesson.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted sm:text-base">{lesson.summary}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="lesson-prose min-w-0">
          {lesson.content.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-[15px] leading-8 sm:text-base">
              <MathInline>{paragraph}</MathInline>
            </p>
          ))}

          {lesson.formulas.length ? (
            <>
              <div className="my-6 rounded-2xl border border-line bg-surface p-5">
                <p className="text-xs font-bold text-muted uppercase tracking-wider">فرمول‌های این درس</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {lesson.formulas.map((formula) => (
                    <div key={formula.label} className="formula-pill">
                      <span className="key">{formula.label}</span>
                      <MathBlock latex={formula.latex} />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {lesson.example ? (
            <div className="example-box">
              <p className="label">{lesson.example.title}</p>
              <MathBlock latex={lesson.example.latex} />
              <ol className="mt-3 space-y-2 text-sm leading-7 text-ink-soft">
                {lesson.example.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          ) : null}

          {lesson.mistakes?.length ? (
            <div className="callout accent">
              <svg className="callout-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 7v6M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div>
                <p className="text-sm font-bold">خطاهای رایج</p>
                <ul className="mt-1 space-y-1 text-sm leading-6">
                  {lesson.mistakes.map((mistake) => (
                    <li key={mistake} className="flex gap-2">
                      <span aria-hidden="true">✕</span>
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          <section className="mt-8 rounded-2xl border border-line bg-surface-2 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">تمرین سریع</p>
                <h3 className="mt-1">یک تمرین کوچک برای تقویت امروز</h3>
              </div>
              <Badge tone="primary">۳ سؤال</Badge>
            </div>
            <div className="mt-4 grid gap-3">
              {quickQuestions.map((question) => (
                <div key={question.id} className="rounded-xl border border-line bg-surface p-4">
                  <p className="text-sm leading-6">
                    <MathInline>{question.prompt}</MathInline>
                  </p>
                  {question.type === 'mc' ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {question.options?.map((option, index) => {
                        const selected = quickAnswers[question.id] === String(index)
                        const show = quickChecked
                        return (
                          <button
                            key={option}
                            onClick={() => setQuickAnswers((previous) => ({ ...previous, [question.id]: String(index) }))}
                            className={`rounded-xl border px-3 py-2 text-sm text-right transition ${
                              selected ? 'border-primary bg-primary-soft' : 'border-line bg-surface-2'
                            } ${show && Number(quickAnswers[question.id]) === question.answer ? 'border-mint bg-mint-soft' : ''}`}
                          >
                            <span className="mr-1 text-muted">{String.fromCharCode(65 + index)}.</span>
                            <MathInline>{option}</MathInline>
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <input
                      className="mt-3 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-right"
                      placeholder="پاسخ"
                      value={quickAnswers[question.id] ?? ''}
                      onChange={(event) => setQuickAnswers((previous) => ({ ...previous, [question.id]: event.target.value }))}
                      aria-label="پاسخ تمرین"
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={checkQuick} disabled={quickChecked}>
                {quickChecked ? 'پاسخ‌ها را بررسی کردم' : 'بررسی پاسخ‌ها'}
              </Button>
              {quickResult ? (
                <p className={`text-sm font-bold ${quickResult.correct === quickResult.total ? 'text-mint' : 'text-accent'}`}>
                  {quickResult.correct} از {quickResult.total} درست
                </p>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28">
          <Card className="p-5">
            <p className="text-xs font-bold text-muted uppercase tracking-wider">خلاصه‌ی فصل</p>
            <p className="mt-2 text-sm leading-6 text-muted">{chapter.subtitle}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button variant={completed ? 'ghost' : 'mint'} onClick={markComplete} disabled={completed}>
                {completed ? '✓ این درس تکمیل شده' : 'علامت‌گذاری به‌عنوان تکمیل‌شده'}
              </Button>
              <Link to="/notes">
                <Button variant="ghost">بروی به یادداشت‌ها</Button>
              </Link>
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold text-muted uppercase tracking-wider">ویدیوهای پیشنهادی</p>
            <p className="mt-2 text-xs leading-5 text-muted">
              این پیوند به صفحه‌ی جست‌وجوی آپارات می‌رود؛ انتخاب ویدئو با بررسی معلم و توجه به منبع پیشنهاد می‌شود. ویدئوهای سایت تولیدشده نیستند.
            </p>
            <a
              className="btn btn-ghost mt-3 w-full !min-h-[42px] text-xs"
              href={`https://www.aparat.com/search/${encodeURIComponent(lesson.videoQuery)}`}
              target="_blank"
              rel="noreferrer"
            >
              جست‌وجوی ویدئو در آپارات ↗
            </a>
          </Card>

          <Card className="p-5">
            <p className="text-xs font-bold text-muted uppercase tracking-wider">این درس در مسیر</p>
            <p className="mt-2 text-sm font-semibold">فصل {chapter.number}: {chapter.title}</p>
            <div className="mt-3 flex flex-col gap-2">
              {prev ? (
                <Link to={`/lesson/${prev.id}`} className="text-sm font-semibold">
                  ← {prev.title}
                </Link>
              ) : <span className="text-xs text-muted">آغاز فصل</span>}
              {next ? (
                <Link to={`/lesson/${next.id}`} className="text-sm font-semibold">
                  {next.title} →
                </Link>
              ) : <span className="text-xs text-muted">پایان فصل</span>}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  )
}
