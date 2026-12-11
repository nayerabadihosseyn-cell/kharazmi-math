import { Link, useLocation } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { topicStats } from '../lib/progress'
import { useAppState } from '../hooks/useAppState'
import { Badge, Card, SectionHead } from '../components/UI'

const toneMap = {
  primary: 'bg-primary-soft text-primary',
  mint: 'bg-mint-soft text-mint',
  accent: 'bg-accent-soft text-accent',
  violet: 'bg-violet-soft text-violet',
  amber: 'bg-amber-soft text-amber',
}

export function Curriculum() {
  const { state } = useAppState()
  const { search } = useLocation()
  const chapterParam = new URLSearchParams(search).get('chapter')
  const visibleChapters = chapterParam && chapterParam !== 'all' ? chapters.filter((chapter) => chapter.id === chapterParam) : chapters
  const stats = visibleChapters.map((chapter) => topicStats(state.attempts, chapter.id))

  return (
    <div>
      <SectionHead
        eyebrow="فهرست مطالب"
        title="درس‌های ریاضی پایه سوم"
        description="هر فصل شامل دو درس آموزشی و یک درس مرور است. می‌توانی از هر درس مستقل شروع کنی."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {visibleChapters.map((chapter, index) => {
          const stat = stats[index]
          const progress = stat.attempts ? Math.round((stat.average / 100) * 100) : 0
          return (
            <Card key={chapter.id} className="overflow-hidden">
              <div className="flex items-start gap-4 p-5">
                <div className={`icon-badge ${toneMap[chapter.color]}`}>
                  <span aria-hidden="true" className="text-xl">{chapter.icon}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-muted uppercase tracking-wider">فصل {chapter.number}</p>
                      <h3 className="mt-0.5 text-lg font-bold">{chapter.title}</h3>
                    </div>
                    {stat.attempts ? <Badge tone="mint">تمرین‌شده</Badge> : <Badge tone="neutral">تازه</Badge>}
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{chapter.subtitle}</p>
                  {stat.attempts ? (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-muted">
                        <span>میانگین تمرین‌ها</span>
                        <strong className="text-ink-soft">{stat.average}٪</strong>
                      </div>
                      <div className="mt-1">
                        <div className="progress"><span style={{ width: `${progress}%` }} /></div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="border-t border-line">
                <div className="flex items-center justify-between px-5 py-3">
                  <span className="text-xs font-semibold text-muted">درس‌های این فصل</span>
                  <Link to={`/curriculum?chapter=${chapter.id}`} className="text-xs font-bold text-primary">
                    همه‌ی درس‌ها
                  </Link>
                </div>
                <nav className="flex flex-col" aria-label={`درس‌های فصل ${chapter.number}`}>
                  {chapter.lessons.map((lesson) => {
                    const done = state.completedLessons.includes(lesson.id)
                    return (
                      <Link
                        key={lesson.id}
                        to={`/lesson/${lesson.id}`}
                        className="flex items-center gap-3 border-t border-line/60 px-5 py-3 first:border-t-0 hover:bg-surface-2"
                      >
                        <span className={`flex-none text-sm ${done ? 'text-mint' : 'text-muted'}`} aria-hidden="true">{done ? '✓' : '○'}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{lesson.title}</span>
                          <span className="block text-xs text-muted">{lesson.duration}</span>
                        </span>
                        <span className="text-xs font-bold text-primary" aria-hidden="true">↗</span>
                      </Link>
                    )
                  })}
                </nav>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-5">
        <p className="text-sm font-bold">نحوه‌ی استفاده از این فهرست</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          ترتیب پیشنهادی از بالا به پایین است، اما لازم نیست همه‌ی فصل‌ها را به‌ترتیب کامل بخوانی. اگر از آزمون تشخیصی رفتی و درس خاصی را پیشنهاد گرفتی، همان را اول بگیر.
        </p>
      </div>
    </div>
  )
}
