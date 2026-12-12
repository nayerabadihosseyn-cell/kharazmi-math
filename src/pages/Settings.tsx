import { useEffect, useState } from 'react'
import { useAppState } from '../hooks/useAppState'
import { useSettings } from '../hooks/useAppState'
import { Badge, Button, Card, SectionHead } from '../components/UI'
import {
  backendConfigured,
  clearSession,
  getSession,
  listClasses,
  signIn,
  signUp,
} from '../lib/backend'
import type { ClassRow } from '../lib/backend'

const statusRows = [
  { feature: 'درس‌ها، فرمول‌ها و نمونه‌ها', status: 'فعال', tone: 'mint' as const, note: 'محتوای آموزشی با فرمول و تمرین سریع.' },
  { feature: 'آزمون تشخیصی و آزمون‌های ساخت‌ی', status: 'فعال', tone: 'mint' as const, note: 'بانک سؤال محلی با بازخورد تشریحی.' },
  { feature: 'آزمایشگاه هندسی تعاملی', status: 'فعال', tone: 'mint' as const, note: 'رسم با نقطه، خط، پاره و دایره؛ بدون وابستگی به GeoGebra.' },
  { feature: 'چت‌یار ریاضی', status: 'حالت قاعده‌محور', tone: 'amber' as const, note: 'پاسخ‌ها با قواعد آموزشی تولید می‌شوند؛ مدل زبانی جداگانه متصل نیست.' },
  { feature: 'یادداشت‌ها', status: 'فعال · محلی', tone: 'mint' as const, note: 'ذخیره در مرورگر؛ با اتصال پشتیبان می‌توان از ذخیره‌سازی مشترک استفاده کرد.' },
  { feature: 'پنل مدرسه', status: 'نمایشی · با پشتیبان', tone: 'amber' as const, note: 'داده‌های کلاس نمونه‌اند؛ با اتصال Supabase، تکلیف و اطلاعیه از پایگاه داده خوانده و ثبت می‌شوند.' },
  { feature: 'لیگ و تیم‌ها', status: 'نمایشی · با پشتیبان', tone: 'amber' as const, note: 'برای رقابت چندنفره واقعی به پایگاه داده و احراز هویت نیاز است؛ با اتصال پشتیبان جدول کلاس واقعی ساخته می‌شود.' },
  { feature: 'پیام‌رسان و گفت‌وگو', status: 'در نقشه‌ی راه', tone: 'neutral' as const, note: 'برای ایمنی کودکان، طراحی عمومی و نظارت‌شده اولویت دارد.' },
  { feature: 'خوانشگر PDF با یادداشت', status: 'در نقشه‌ی راه', tone: 'neutral' as const, note: 'نسخه‌ی فعلی فایل‌های PDF را پردازش نمی‌کند.' },
  { feature: 'اعلان‌های سروری', status: 'نیازمند پشتیبان', tone: 'neutral' as const, note: 'سایت ایستا برای اعلان زمان‌واقعی به سرور نیاز دارد.' },
  { feature: 'گواهی دیجیتال', status: 'ارائه‌نشده', tone: 'neutral' as const, note: 'بدون مجوز رسمی، این سامانه گواهی رسمی صادر نمی‌کند.' },
]


function BackendCard() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [session, setSession] = useState(() => getSession())
  const [classCount, setClassCount] = useState(0)

  async function connect(action: 'signin' | 'signup') {
    if (!email.trim() || !password) {
      setError('ایمیل و رمز عبور را وارد کن.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      if (action === 'signup' && !username.trim()) {
        setError('برای ثبت‌نام، یک نام کاربری هم وارد کن.')
        setBusy(false)
        return
      }
      if (action === 'signup') {
        await signUp(email, password, username)
      } else {
        await signIn(email, password)
      }
      const classes: ClassRow[] = await listClasses()
      setClassCount(classes.length)
      setSession(getSession())
      setPassword('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'اتصال ناموفق بود.')
    } finally {
      setBusy(false)
    }
  }

  if (!backendConfigured) {
    return (
      <Card className="mt-4 p-5">
        <div className="flex items-center gap-2">
          <Badge tone="amber">اختیاری</Badge>
          <h3 className="text-sm font-bold">لایه‌ی پشتیبان (Supabase) خاموش است</h3>
        </div>
        <p className="mt-2 text-sm leading-7 text-muted">
          سایت بدون این لایه هم کامل است: آزمون‌ها، یادداشت‌ها و تیم‌ها در همین دستگاه ذخیره می‌شوند. برای اتصال،
          <span className="font-semibold"> supabase/schema.sql</span> را در پروژه‌ی Supabase اجرا کن، سپس
          متغیرهای <code className="rounded bg-surface-2 px-1">VITE_SUPABASE_URL</code> و{' '}
          <code className="rounded bg-surface-2 px-1">VITE_SUPABASE_ANON_KEY</code> را تنظیم و دوباره بیلد کن.
        </p>
      </Card>
    )
  }

  if (!session) {
    return (
      <Card className="mt-4 p-5">
        <div className="flex items-center gap-2">
          <Badge tone="mint">اختیاری</Badge>
          <h3 className="text-sm font-bold">ورود به حساب پشتیبان</h3>
        </div>
        <p className="mt-2 text-sm leading-7 text-muted">
          با ورود، تکلیف‌ها، اطلاعیه‌ها و پیشرفت فرزند از پایگاه داده خوانده می‌شوند و به آن نوشته می‌شوند.
          اگر ورود نکنی، همه‌چیز همچنان محلی می‌ماند.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            className="input"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ایمیل"
            aria-label="ایمیل"
            autoComplete="email"
          />
          <input
            className="input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="رمز عبور"
            aria-label="رمز عبور"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
          {mode === 'signup' ? (
            <input
              className="input sm:col-span-2"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="نام کاربری (مثلاً معلم_ریاضی)"
              aria-label="نام کاربری"
            />
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="primary" className="!min-h-[44px]" disabled={busy} onClick={() => connect(mode)}>
            {mode === 'signup' ? 'ثبت‌نام و ورود' : 'ورود'}
          </Button>
          <Button variant="ghost" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null) }}>
            {mode === 'signin' ? 'سابانیم ندارم' : 'از قبل حساب دارم'}
          </Button>
        </div>
        {error ? <p className="mt-3 text-xs text-danger">{error}</p> : null}
      </Card>
    )
  }

  return (
    <Card className="mt-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge tone="mint">متصل شدید</Badge>
          <p className="mt-2 text-sm text-ink-soft">
            ورود با <span className="font-semibold">{session.email}</span>
            {classCount > 0 ? ` · ${classCount} کلاس در دسترس است` : ' · هنوز کلاسی به این حساب متصل نشده است'}
          </p>
        </div>
        <Button variant="ghost" onClick={() => { clearSession(); setSession(null); setClassCount(0) }}>خروج</Button>
      </div>
      <p className="mt-3 text-xs leading-6 text-muted">
        پس از خروج، همه‌ی صفحه‌ها دوباره به حالت محلی برمی‌گردند. داده‌های محلی حذف نمی‌شوند.
      </p>
    </Card>
  )
}

export function Settings() {
  const { settings, setSettings } = useSettings()
  const { state } = useAppState()

  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * settings.fontScale}px`
  }, [settings.fontScale])

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion)
  }, [settings.reduceMotion])

  function resetAll() {
    if (!window.confirm('همه‌ی داده‌های محلی (آزمون‌ها، یادداشت‌ها، جلسه‌ها) پاک شود؟ این کار قابل بازگشت نیست.')) return
    try {
      localStorage.removeItem('riyazhiyar:v1')
    } catch {
      /* ignore */
    }
    window.location.reload()
  }

  return (
    <div>
      <SectionHead eyebrow="تنظیمات" title="حالت نمایش و داده‌های محلی" description="این صفحه همان چیزی است که در اختیار تو می‌گذاریم؛ هم رابط، هم وضعیت قابلیت‌های سایت." />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5">
          <h3 className="text-sm font-bold">نمایش</h3>
          <label className="field-label mt-3" htmlFor="font-scale">اندازه‌ی متن</label>
          <input id="font-scale" type="range" min="0.9" max="1.25" step="0.05" className="w-full accent-primary" value={settings.fontScale} onChange={(event) => setSettings({ ...settings, fontScale: Number(event.target.value) })} />
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>کوچک‌تر</span>
            <span>{Math.round(settings.fontScale * 100)}٪</span>
            <span>بزرگ‌تر</span>
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm">
            <input type="checkbox" className="accent-primary" checked={settings.reduceMotion} onChange={(event) => setSettings({ ...settings, reduceMotion: event.target.checked })} />
            کاهش حرکت
          </label>
          <p className="mt-1 text-xs text-muted">با فعال‌کردن این گزینه، انیمیشن‌ها و انتقال‌های صحنه به‌شدت محدود می‌شوند.</p>
          <label className="mt-4 flex items-center gap-3 text-sm">
            <input type="checkbox" className="accent-primary" checked={settings.soundEnabled} onChange={(event) => setSettings({ ...settings, soundEnabled: event.target.checked })} />
            صدای پایان تایمر
          </label>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold">داده‌های محلی</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs text-muted">آزمون‌های ثبت‌شده</p>
              <p className="mt-1 text-xl font-black">{state.attempts.length}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs text-muted">یادداشت‌ها</p>
              <p className="mt-1 text-xl font-black">{state.notes.length}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs text-muted">جلسه‌های مطالعه</p>
              <p className="mt-1 text-xl font-black">{state.sessions.length}</p>
            </div>
            <div className="rounded-xl bg-surface-2 p-3">
              <p className="text-xs text-muted">درس‌های تکمیل‌شده</p>
              <p className="mt-1 text-xl font-black">{state.completedLessons.length}</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-6 text-muted">
            داده‌ها در <code className="rounded bg-surface-2 px-1">localStorage</code> همین مرورگر ذخیره می‌شوند و با پاک‌کردن داده‌های مرورگر یا استفاده از حالت خصوصی ممکن است ناپدید شوند. برای انتقال یا پشتیبان‌گیری، نسخه‌ی بعدی می‌تواند خروجی JSON ارائه دهد.
          </p>
          <Button variant="danger" className="mt-4 w-full" onClick={resetAll}>پاک‌کردن همه‌ی داده‌های محلی</Button>
        </Card>
      </div>

      <BackendCard />

      <SectionHead eyebrow="شفافیت" title="وضعیت قابلیت‌ها" description="هر بخش یا فعال است، یا برچسب «آزمایشی/نیازمند پشتیبان» دارد. چیزی را کامل نشان نمی‌دهیم که روی موبایل یا در حالت آفلاین کار نکند." />
      <Card className="p-5">
        <div className="overflow-x-auto rounded-xl border border-line">
          <table>
            <thead>
              <tr><th>قابلیت</th><th>وضعیت</th><th>توضیح</th></tr>
            </thead>
            <tbody>
              {statusRows.map((row) => (
                <tr key={row.feature}>
                  <td className="font-semibold">{row.feature}</td>
                  <td><Badge tone={row.tone}>{row.status}</Badge></td>
                  <td className="text-xs leading-6 text-muted">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-bold">حریم خصوصی</h3>
          <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
            <li>• به‌صورت پیش‌فرض، هیچ داده‌ای به سرور فرستاده نمی‌شود.</li>
            <li>• اطلاعات واردشده فقط برای شما، روی همین دستگاه، ذخیره می‌شود.</li>
            <li>• اگر لایه‌ی پشتیبان را فعال کنی، داده‌ها به پایگاه داده‌ی مشخص‌شده منتقل می‌شوند.</li>
            <li>• کلیدها هرگز در کد مرورگر قرار نمی‌گیرند؛ در نسخه‌ی واقعی باید از یک تابع سمت سرور عبور کنند.</li>
          </ul>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-bold">دسترس‌پذیری</h3>
          <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
            <li>• ساختار صفحه با عنوان‌های معنایی و ناوبری با کیبورد سازگار است.</li>
            <li>• دکمه‌ها اندازه‌ی لمسی کافی دارند و حالت فوکوس روشن مشخص است.</li>
            <li>• اندازه‌ی متن قابل تنظیم است؛ برای نیازهای بصری بیشتر می‌توانی از تنظیمات سیستم هم استفاده کنی.</li>
            <li>• برای بهبود دسترس‌پذیری، بازخورد شما را می‌پذیریم.</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
