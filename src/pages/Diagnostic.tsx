import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { buildTest, createAttempt, attemptPercent, isCorrect } from '../lib/quiz'
import type { Attempt } from '../lib/types'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, MathInline, ProgressBar, SectionHead, Stat } from '../components/UI'
import { formatDuration } from '../lib/storage'

const DIAGNOSTIC_COUNT = 12

export function Diagnostic() {
  const { state, update } = useAppState()
  const [questions, setQuestions] = useState(() => buildTest({ count: DIAGNOSTIC_COUNT }))
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [attempt, setAttempt] = useState<Attempt | null>(null)

  useEffect(() => {
    if (!started || finished) return
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [started, finished])

  const currentQuestion = questions[current]
  const start = () => {
    setQuestions(buildTest({ count: DIAGNOSTIC_COUNT }))
    setCurrent(0)
    setAnswers({})
    setSeconds(0)
    setFinished(false)
    setAttempt(null)
    setStarted(true)
  }

  const choose = (index: number) => {
    setAnswers((previous) => ({ ...previous, [currentQuestion.id]: String(index) }))
  }

  const next = () => {
    if (current < questions.length - 1) setCurrent(current + 1)
  }

  const finish = () => {
    const result = createAttempt(questions, answers, seconds, 'آزمون تشخیصی')
    setAttempt(result.attempt)
    setFinished(true)
    update((previous) => ({ ...previous, attempts: [result.attempt, ...previous.attempts] }))
  }

  const results = useMemo(() => {
    if (!attempt) return []
    return chapters
      .map((chapter) => {
        const chapterQuestions = questions.filter((question) => question.chapterId === chapter.id)
        if (!chapterQuestions.length) return null
        const correct = chapterQuestions.filter((question) => isCorrect(question, answers[question.id])).length
        return { chapter, correct, total: chapterQuestions.length, percent: Math.round((correct / chapterQuestions.length) * 100) }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
  }, [attempt, answers, questions])

  if (!started) {
    return (
      <div className="mx-auto max-w-3xl">
        <SectionHead eyebrow="گام اول" title="آزمون تشخیصی" description="این آزمون برای سنجش نیست؛ برای پیدا کردن نقطه‌ی شروع درست است. هر سؤال یک مبحث از فصل‌های پایه سوم را بررسی می‌کند." />
        <Card className="p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat value="۱۲" label="سؤال" />
            <Stat value="۱۵ دقیقه" label="زمان تقریبی" />
            <Stat value="۱۰۰%" label="رایگان" />
          </div>
          <ul className="mt-6 space-y-2 text-sm leading-6 text-ink-soft">
            <li>• هر سؤال یک گزینه درست دارد؛ برای پاسخ نهایی لازم نیست همه را حدس بزنی.</li>
            <li>• نتیجه‌ات را بر اساس مبحث تحلیل می‌کنیم و درس‌های اولویت‌دار را پیشنهاد می‌دهیم.</li>
            <li>• می‌توانی هر زمان آزمون را دوباره بگیری تا روند خودت را دنبال کنی.</li>
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button variant="primary" className="!px-5 !py-3" onClick={start}>
              شروع آزمون
            </Button>
            <Link to="/curriculum">
              <Button variant="ghost">اول یک درس را ببینم</Button>
            </Link>
          </div>
        </Card>
        <Card className="mt-4 p-5">
          <p className="text-xs font-bold text-muted">نکته‌ی دقت</p>
          <p className="mt-1 text-sm leading-6 text-ink-soft">
            اگر سؤالی را نمی‌دانستی، حدس زدن هم مشکل ندارد؛ اما برای نتیجه‌ی دقیق‌تر می‌توانی سؤال را رد کنی. در نسخه‌ی فعلی، پاسخ خالی به‌صورت «نپاسخ» ثبت می‌شود.
          </p>
        </Card>
      </div>
    )
  }

  if (finished && attempt) {
    const percent = attemptPercent(attempt)
    const weak = results.filter((item) => item.percent < 70).sort((a, b) => a.percent - b.percent)[0]
    return (
      <div className="mx-auto max-w-3xl">
        <SectionHead eyebrow="نتیجه" title="نمای کلی آزمون تشخیصی" description={`زمان مشارکت: ${formatDuration(attempt.durationSec)}`} />
        <Card className="p-6 sm:p-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="text-center sm:text-right">
              <p className="text-xs font-bold text-muted">نمره</p>
              <p className="text-4xl font-black">{percent}<span className="text-xl text-muted">٪</span></p>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-lg">{percent >= 80 ? 'پایه‌ی خوبی داری' : percent >= 60 ? 'پایه‌ی قابل‌استفاده‌ای داری' : 'لحظه‌ای برای تقویت پایه‌ها'}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">
                {percent >= 80
                  ? 'برای آماده‌سازی بهتر، ایستگاه‌های پرچالش فصل‌های پیشرفته را تمرین کن.'
                  : percent >= 60
                    ? 'چند مبحث هنوز پایدار نیستند؛ با درس‌های پیشنهادی شروع کن.'
                    : 'اول پایه‌های اولیه را محکم کن؛ بقیه‌ی مسیر روی آن سوار می‌شود.'}
              </p>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <Stat value={`${attempt.score}/${attempt.total}`} label="پاسخ‌های درست" />
            <Stat value={formatDuration(attempt.durationSec)} label="مدت آزمون" />
            <Stat value={state.attempts.length} label="آزمون‌های ثبت‌شده" />
          </div>
          <div className="mt-7">
            <p className="text-sm font-bold">جزئیات بر اساس مبحث</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {results.map((item) => (
                <div key={item.chapter.id} className="rounded-2xl border border-line p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{item.chapter.number}. {item.chapter.title}</span>
                    <span className={`text-sm font-black ${item.percent < 60 ? 'text-accent' : 'text-mint'}`}>{item.percent}٪</span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={item.percent} tone={item.percent < 60 ? 'accent' : 'mint'} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">{item.correct} از {item.total} سؤال</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            {weak ? (
              <Link to={`/curriculum?lesson=${weak.chapter.lessons[0].id}`}>
                <Button variant="primary">شروع از درس «{weak.chapter.lessons[0].title}»</Button>
              </Link>
            ) : null}
            <Link to="/dashboard">
              <Button variant="mint">رفتن به داشبورد</Button>
            </Link>
            <Button variant="ghost" onClick={start}>
              آزمون دوباره
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (!currentQuestion) return null

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <Link to="/" className="text-sm font-semibold text-muted hover:text-ink">
          ← لغو
        </Link>
        <div className="flex items-center gap-2">
          <span className={`timer-pill ${seconds > 600 ? 'urgent' : ''}`} aria-label="زمان سپری‌شده">
            ⏱ {formatDuration(seconds)}
          </span>
          <Badge tone="neutral">سؤال {current + 1} از {questions.length}</Badge>
        </div>
      </div>

      <ProgressBar value={((current + 1) / questions.length) * 100} />

      <Card className="p-6 sm:p-8">
        <p className="text-xs font-bold text-muted">مبحث</p>
        <p className="mt-1 text-sm font-semibold text-ink-soft">{currentQuestion.topic}</p>
        <h2 className="mt-4 text-xl font-bold leading-8">{currentQuestion.prompt}</h2>
        {currentQuestion.type === 'mc' ? (
          <div className="mt-6 grid gap-3">
            {currentQuestion.options?.map((option, index) => {
              const selected = answers[currentQuestion.id] === String(index)
              return (
                <button
                  key={option}
                  onClick={() => choose(index)}
                  className={`option ${selected ? 'selected' : ''}`}
                  aria-pressed={selected}
                >
                  <span className="letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">
                    <MathInline>{option}</MathInline>
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <form
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            onSubmit={(event) => {
              event.preventDefault()
              if (answers[currentQuestion.id] == null) return
              if (current === questions.length - 1) finish()
              else next()
            }}
          >
            <input
              className="w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-right text-lg focus:border-primary focus:bg-surface"
              placeholder="پاسخ را بنویس (مثلاً ۴ یا ۳√۲)"
              value={answers[currentQuestion.id] ?? ''}
              onChange={(event) => setAnswers((previous) => ({ ...previous, [currentQuestion.id]: event.target.value }))}
              aria-label="پاسخ"
              autoFocus
            />
            <Button variant="primary" type="submit" disabled={answers[currentQuestion.id] == null}>
              {current === questions.length - 1 ? 'پایان و نمایش نتیجه' : 'سؤال بعد'}
            </Button>
          </form>
        )}

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs text-muted">اگر نمی‌دانستی، می‌توانی رد کنی.</p>
          {current > 0 ? (
            <Button variant="ghost" onClick={() => setCurrent(current - 1)}>
              سؤال قبل
            </Button>
          ) : null}
        </div>
      </Card>

      {answers[currentQuestion.id] != null && current < questions.length - 1 ? (
        <div className="mt-4 flex justify-end">
          <Button variant="primary" onClick={next}>
            سؤال بعد ←
          </Button>
        </div>
      ) : null}
    </div>
  )
}
