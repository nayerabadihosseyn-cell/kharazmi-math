import { useEffect, useState } from 'react'
import { Badge, Card, SectionHead, Tabs } from '../components/UI'
import {
  backendConfigured,
  classLeaderboard,
  currentRole,
  getSession,
  listClasses,
} from '../lib/backend'
import type { LeaderboardEntry } from '../lib/backend'

const levels = {
  school: {
    label: 'مدرسه',
    note: 'این جدول نمایشی است و با داده‌های محلی ساخته شده.',
    rows: [
      { rank: 1, name: 'دانش‌آموز A', accuracy: 92, improvement: 18, consistency: 88, score: 94 },
      { rank: 2, name: 'دانش‌آموز B', accuracy: 88, improvement: 12, consistency: 91, score: 91 },
      { rank: 3, name: 'دانش‌آموز C', accuracy: 84, improvement: 24, consistency: 76, score: 88 },
      { rank: 4, name: 'دانش‌آموز D', accuracy: 79, improvement: 9, consistency: 83, score: 82 },
      { rank: 5, name: 'دانش‌آموز E', accuracy: 76, improvement: 5, consistency: 79, score: 78 },
    ],
  },
  region: {
    label: 'منطقه',
    note: 'داده‌ی منطقه‌ای نمایشی است؛ در نسخه‌ی آنلاین با پایگاه داده‌ی احرازشده پر می‌شود.',
    rows: [
      { rank: 1, name: 'گروه آزمونگران ۱', accuracy: 90, improvement: 15, consistency: 87, score: 93 },
      { rank: 2, name: 'گروه آزمونگران ۲', accuracy: 87, improvement: 11, consistency: 84, score: 89 },
      { rank: 3, name: 'گروه آزمونگران ۳', accuracy: 85, improvement: 20, consistency: 78, score: 87 },
    ],
  },
  national: {
    label: 'کشوری',
    note: 'رتبه‌بندی کشوری در نسخه‌ی فعلی نمایشی است و نباید به‌عنوان نتیجه‌ی رسمی معرفی شود.',
    rows: [
      { rank: 1, name: 'گروه آزمونگران ۱', accuracy: 91, improvement: 16, consistency: 86, score: 93 },
      { rank: 2, name: 'گروه آزمونگران ۲', accuracy: 89, improvement: 13, consistency: 85, score: 90 },
      { rank: 3, name: 'گروه آزمونگران ۳', accuracy: 86, improvement: 19, consistency: 79, score: 88 },
    ],
  },
}

export function Leaderboard() {
  const [level, setLevel] = useState<'school' | 'region' | 'national'>('school')
  const data = levels[level]
  const connected = backendConfigured && Boolean(getSession())
  const [realRows, setRealRows] = useState<LeaderboardEntry[] | null>(null)
  const [realClass, setRealClass] = useState<string | null>(null)

  useEffect(() => {
    if (!connected) {
      setRealRows(null)
      setRealClass(null)
      return
    }
    let cancelled = false
    currentRole()
      .then((role) => {
        if (!['teacher', 'admin'].includes(role)) {
          if (!cancelled) setRealRows(null)
          return null
        }
        return listClasses()
      })
      .then((classes) => {
        if (cancelled || !classes || !classes.length) return null
        const first = classes[0]
        setRealClass(first.name)
        return classLeaderboard(first.id)
      })
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setRealRows(rows)
      })
      .catch(() => {
        if (!cancelled) setRealRows(null)
      })
    return () => { cancelled = true }
  }, [connected])

  const isReal = level === 'school' && realRows !== null
  const real = isReal ? realRows : null

  return (
    <div>
      <SectionHead
        eyebrow="رقابت سالم"
        title="لیگ درسی"
        description="رتبه‌بندی فقط با سرعت سنجیده نمی‌شود؛ دقت، پیشرفت و پایداری هم وزن دارند. هدف، تشویق به یادگیری است، نه ایجاد فشار."
      />
      <Tabs tabs={[{ id: 'school', label: 'مدرسه' }, { id: 'region', label: 'منطقه' }, { id: 'national', label: 'کشوری' }]} active={level} onChange={(value) => setLevel(value as typeof level)} />
      <Card className="mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3">
          <span className="text-xs font-semibold text-muted">
            {isReal ? `${realClass ?? 'کلاس'} · ${real?.length ?? 0} دانش‌آموز` : `${data.label} · ${data.rows.length} ردیف نمایشی`}
          </span>
          {isReal ? <Badge tone="mint">داده‌ی واقعی</Badge> : <Badge tone="amber">داده‌ی نمونه</Badge>}
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs leading-6 text-muted">
            {isReal ? 'بر اساس آزمون‌های ثبت‌شده در همین کلاس؛ دقت به‌صورت میانگین وزنی نمایش داده می‌شود.' : data.note}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table>
              <thead>
                {isReal ? (
                  <tr><th>رتبه</th><th>نام/شناسه</th><th>آزمون‌ها</th><th>دقت</th></tr>
                ) : (
                  <tr><th>رتبه</th><th>نام/شناسه</th><th>دقت</th><th>پیشرفت</th><th>پایداری</th><th>امتیاز ترکیبی</th></tr>
                )}
              </thead>
              <tbody>
                {real
                  ? real.map((row, index) => (
                      <tr key={`real-${index}`}>
                        <td className="num font-bold">{index + 1}</td>
                        <td className="font-semibold">{row.name}</td>
                        <td className="num">{row.attempts}</td>
                        <td className="num font-bold text-primary">{row.accuracy}٪</td>
                      </tr>
                    ))
                  : data.rows.map((row) => (
                      <tr key={`${level}-${row.rank}`}>
                        <td className="num font-bold">{row.rank}</td>
                        <td className="font-semibold">{row.name}</td>
                        <td className="num">{row.accuracy}٪</td>
                        <td className="num">+{row.improvement}</td>
                        <td className="num">{row.consistency}٪</td>
                        <td className="num font-bold text-primary">{row.score}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="grid gap-3 border-t border-line bg-surface-2 p-4 sm:grid-cols-3">
          <div><p className="text-[11px] font-bold text-muted">دقت</p><p className="mt-1 text-xs leading-5 text-muted">نسبت پاسخ‌های درست به مجموع سؤال‌های امتحان‌های مشخص.</p></div>
          <div><p className="text-[11px] font-bold text-muted">پیشرفت</p><p className="mt-1 text-xs leading-5 text-muted">تفاوت سطح عملکرد در برابر اولین آزمون‌های ثبت‌شده.</p></div>
          <div><p className="text-[11px] font-bold text-muted">پایداری</p><p className="mt-1 text-xs leading-5 text-muted">میانگین انحراف عملکرد؛ پراکندگی کم‌تر یعنی رتبه‌ی مطمئن‌تر.</p></div>
        </div>
      </Card>
      <p className="mt-4 text-xs leading-6 text-muted">
        {isReal
          ? 'این جدول از آزمون‌های ثبت‌شده در پایگاه داده ساخته شده و فقط برای حساب معلم/مدیر نمایش داده می‌شود.'
          : 'برای رقابت چندنفره واقعی، داده‌های آزمون باید با احراز هویت و صفحه‌های امن ثبت شوند. در نسخه‌ی محلی هیچ امتیاز رتبه‌بندی واقعی در سرور وجود ندارد.'}
      </p>
    </div>
  )
}
