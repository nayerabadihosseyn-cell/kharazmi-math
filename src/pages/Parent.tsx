import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { Badge, Button, Card, ProgressBar, SectionHead } from '../components/UI'
import { backendConfigured, getSession, listGuardianships, studentProgress } from '../lib/backend'
import type { ProgressEntry } from '../lib/backend'

const sample = [
  { chapter: 'فصل ۱ · مجموعه‌ها و توان‌ها', mastery: 82, attempts: 5 },
  { chapter: 'فصل ۲ · اعداد حقیقی', mastery: 71, attempts: 3 },
  { chapter: 'فصل ۳ · قندها', mastery: 58, attempts: 2 },
  { chapter: 'فصل ۴ · مثلثات', mastery: 46, attempts: 1 },
]

export function Parent() {
  const connected = backendConfigured && Boolean(getSession())
  const [childName, setChildName] = useState<string | null>(null)
  const [progress, setProgress] = useState<ProgressEntry[] | null>(null)

  useEffect(() => {
    if (!connected) {
      setProgress(null)
      setChildName(null)
      return
    }
    let cancelled = false
    listGuardianships()
      .then((rows) => {
        if (cancelled) return undefined
        const first = rows[0] ?? null
        setChildName(first ? first.studentName : null)
        if (!first) {
          setProgress([])
          return undefined
        }
        return studentProgress(first.studentId)
      })
      .then((result) => {
        if (!cancelled && Array.isArray(result)) setProgress(result)
      })
      .catch(() => {
        if (!cancelled) setProgress(null)
      })
    return () => { cancelled = true }
  }, [connected])

  const realProgress = progress && progress.length ? progress : null
  const totalAttempts = realProgress ? realProgress.reduce((sum, item) => sum + item.attempts, 0) : 0
  const totalCorrect = realProgress ? realProgress.reduce((sum, item) => sum + item.correct, 0) : 0
  const totalQuestions = realProgress ? realProgress.reduce((sum, item) => sum + item.total, 0) : 0
  const overall = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0

  return (
    <div>
      <SectionHead
        eyebrow="برای والدین"
        title="پیشرفت فرزندتان"
        description="این صفحه در نسخه‌ی فعلی با داده‌ی نمونه نشان داده می‌شود. در نسخه‌ی واقعی، والد فقط داده‌ی فرزندی را می‌بیند که فرزند یا مدرسه دسترسی به آن را تأیید کرده است."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-bold text-muted">تسلط کلی</p>
          <p className="mt-1 text-2xl font-black">{realProgress ? `${overall}٪` : '۶۹٪'}</p>
          <p className="text-xs text-muted">{realProgress ? 'برآوردشده از آزمون‌های ثبت‌شده' : 'میانگین نمایشی'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-muted">آزمون‌های اخیر</p>
          <p className="mt-1 text-2xl font-black">{realProgress ? totalAttempts : 11}</p>
          <p className="text-xs text-muted">{realProgress ? 'در پایگاه داده' : 'در بازه‌ی نمایشی'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-bold text-muted">جلسه‌های مطالعه</p>
          <p className="mt-1 text-2xl font-black">۹</p>
          <p className="text-xs text-muted">با تایمر</p>
        </Card>
      </div>

      <Card className="mt-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold">تسلط بر مفاهیم</h3>
          {realProgress ? <Badge tone="mint">داده‌ی واقعی</Badge> : <Badge tone="amber">داده‌ی نمونه</Badge>}
        </div>
        <div className="mt-4 space-y-4">
          {realProgress
            ? realProgress.map((item) => {
                const chapter = chapters.find((entry) => entry.id === item.chapterId)
                const label = chapter ? `${chapter.number}. ${chapter.title}` : item.chapterId
                return (
                  <div key={item.chapterId}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold">{label}</span>
                      <span className="text-muted">{item.accuracy}٪ · {item.attempts} آزمون</span>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar value={item.accuracy} tone={item.accuracy >= 70 ? 'mint' : 'accent'} />
                    </div>
                  </div>
                )
              })
            : sample.map((item) => (
                <div key={item.chapter}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold">{item.chapter}</span>
                    <span className="text-muted">{item.mastery}٪ · {item.attempts} آزمون</span>
                  </div>
                  <div className="mt-1.5">
                    <ProgressBar value={item.mastery} tone={item.mastery >= 70 ? 'mint' : 'accent'} />
                  </div>
                </div>
              ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="border-primary/30 bg-primary-soft p-5">
          <p className="text-xs font-bold text-primary">قدم پیشنهادی</p>
          <h3 className="mt-1 text-lg font-bold">اول قندها، بعد مثلثات</h3>
          <p className="mt-1.5 text-sm leading-6 text-ink-soft">
            در نمایش، قندها و مثلثات ضعیف‌ترند. پیشنهاد من یک درس کوتاه روزانه در هر فصل است، به‌جای تلاش برای حل کردن فهرست طولانی تمرین‌ها.
          </p>
          <Link to="/curriculum" className="mt-3 inline-flex">
            <Button variant="primary" className="!min-h-[40px]">مشاهده‌ی درس‌های پیشنهادی</Button>
          </Link>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold text-muted uppercase tracking-wider">حمایت، بدون فشار</p>
          <ul className="mt-3 space-y-2 text-sm leading-6.5 text-ink-soft">
            <li>• از «چرا این را نمی‌توانستی؟» به‌جای «چرا این‌قدر حوصله نداری؟» بپرسید.</li>
            <li>• پس از خطا، اول بپرسید «کجای راه را گم کردیم؟» تا خودتان پیدا کنید.</li>
            <li>• جلسه‌های کوتاه و منظم را پاداش بدهید؛ نه فقط نتیجه‌ی نهایی.</li>
            <li>• اگر اضطراب امتحان بالا رفته، اول چند دقیقه استراحت و بعد یک تمرین ساده شروع کنید.</li>
          </ul>
          <p className="mt-3 text-[11px] leading-5 text-muted">
            این یادداشت‌ها حمایتی و آموزشی‌اند؛ جای معرفی تشخیص یا درمان حرفه‌ای نیستند. در موارد مداوم، مشورت با متخصص توصیه می‌شود.
          </p>
        </Card>
      </div>

      <Card className="mt-4 border-dashed border-line p-5">
        <p className="text-sm font-bold">حریم خصوصی</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          شماره‌ی تماس، نشانی، کد ملی و جزئیات حساس دانش‌آموز در این سامانه به‌صورت عمومی نمایش داده نمی‌شوند و فقط در صورت ضرورت و با حفاظت مناسب جمع‌آوری می‌شوند. در نسخه‌ی محلی هیچ داده‌ی واقعی‌ای پردازش نمی‌شود.
        </p>
      </Card>
    </div>
  )
}
