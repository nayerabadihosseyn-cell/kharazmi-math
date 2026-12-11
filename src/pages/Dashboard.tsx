import { Link } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { attemptPercent } from '../lib/quiz'
import { overallMastery, recentTrend, suggestedNextChapter, topicStats, totalStudyMinutes } from '../lib/progress'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, EmptyState, ProgressBar, ProgressRing, SectionHead, Sparkline, Stat } from '../components/UI'
import { formatDuration, formatDate } from '../lib/storage'

export function Dashboard() {
  const { state } = useAppState()
  const attempts = state.attempts
  const mastery = overallMastery(attempts)
  const trend = recentTrend(attempts)
  const stats = chapters.map((chapter) => topicStats(attempts, chapter.id))
  const masteryByChapter = Object.fromEntries(stats.map((stat) => [stat.chapterId, stat.average]))
  const next = suggestedNextChapter(chapters.map((chapter) => chapter.id), masteryByChapter)
  const recent = [...attempts].sort((a, b) => b.at - a.at).slice(0, 5)
  const minutes = totalStudyMinutes(state.sessions)
  const completed = state.completedLessons.length
  const totalLessons = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0)

  return (
    <div>
      <SectionHead eyebrow="پیشرفت" title="داشبورد یادگیری" description="نمای کلی از تمرین‌ها، تسلط بر فصل‌ها و مسیر پیشنهادی." />

      {!attempts.length ? (
        <EmptyState
          emoji="📈"
          title="هنوز داده‌ای ثبت نشده"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/diagnostic">
                <Button variant="primary">اول آزمون تشخیصی را بگیر</Button>
              </Link>
              <Link to="/quiz">
                <Button variant="ghost">ساخت آزمون</Button>
              </Link>
            </div>
          }
        >
          وقتی یک آزمون را پاسخ دادی، اینجا می‌توانی روند، نقاط قوت و ضعف و پیشنهاد قدم بعدی را ببینی.
        </EmptyState>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="p-5 flex flex-col items-center text-center">
            <ProgressRing value={mastery} size={190} label="میانگین تازه‌ترین آزمون‌ها" />
            <p className="mt-2 text-sm text-muted">سطح کلی تسلط</p>
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <Stat value={attempts.length} label="آزمون" />
            <Stat value={minutes} label="دقیقه مطالعه" />
            <Stat value={completed} label="درس تکمیل‌شده" />
            <Stat value={`${Math.round((completed / Math.max(totalLessons, 1)) * 100)}٪`} label="پیشرفت درس‌ها" />
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">روند</p>
                <h3 className="mt-1 text-lg">پیشرفت در زمان</h3>
              </div>
              <Badge tone="primary">آخرین {trend.length} آزمون</Badge>
            </div>
            <div className="mt-3">
              <Sparkline values={trend} height={90} />
            </div>
            {trend.length >= 2 ? (
              <p className="mt-2 text-xs text-muted">
                میانگین آزمون‌های اخیر: {Math.round(trend.reduce((sum, value) => sum + value, 0) / trend.length)}٪
              </p>
            ) : null}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">تسلط</p>
                <h3 className="mt-1 text-lg">بر اساس فصل</h3>
              </div>
              <Badge tone="neutral">{attempts.length} آزمون</Badge>
            </div>
            <div className="mt-4 space-y-3">
              {stats.map((stat, index) => (
                <div key={stat.chapterId}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold">{chapters[index].number}. {chapters[index].title}</span>
                    <span className="text-muted">{stat.attempts ? `${stat.average}٪ · ${stat.attempts} آزمون` : 'بدون داده'}</span>
                  </div>
                  <div className="mt-1">
                    <ProgressBar value={stat.average} tone={stat.average >= 70 ? 'mint' : 'accent'} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {next ? (
            <Card className="border-primary/30 bg-primary-soft p-5">
              <p className="text-xs font-bold text-primary">قدم پیشنهادی</p>
              <h3 className="mt-1 text-lg font-bold">اولین درس فصل {chapters.find((chapter) => chapter.id === next)?.number}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-soft">
                این فصل را با میانگین پایین‌تری امتحان کرده‌ای. یک درس کوتاه شروع کن و بعد با آزمون همان فصل، تسلط را بررسی کن.
              </p>
              <Link to={`/lesson/${chapters.find((chapter) => chapter.id === next)?.lessons[0].id}`}>
                <Button variant="primary" className="mt-3 w-full">
                  شروع این درس
                </Button>
              </Link>
            </Card>
          ) : null}
        </div>
      </div>

      {recent.length ? (
        <>
          <SectionHead title="آزمون‌های اخیر" description="برای هر آزمون می‌توانی جزئیات و توضیح پاسخ‌ها را ببینی." />
          <div className="space-y-3">
            {recent.map((attempt) => (
              <Card key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-bold">{attempt.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{formatDate(attempt.at)} · {attempt.total} سؤال</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-lg font-black ${attemptPercent(attempt) >= 70 ? 'text-mint' : 'text-accent'}`}>
                    {attemptPercent(attempt)}٪
                  </span>
                  <span className="text-xs text-muted">{formatDuration(attempt.durationSec)}</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}
