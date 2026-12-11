import { useEffect } from 'react'
import { useAppState } from '../hooks/useAppState'
import { useSettings } from '../hooks/useAppState'
import { Badge, Button, Card, SectionHead } from '../components/UI'

const statusRows = [
  { feature: 'درس‌ها، فرمول‌ها و نمونه‌ها', status: 'فعال', tone: 'mint' as const, note: 'محتوای آموزشی با فرمول و تمرین سریع.' },
  { feature: 'آزمون تشخیصی و آزمون‌های ساخت‌ی', status: 'فعال', tone: 'mint' as const, note: 'بانک سؤال محلی با بازخورد تشریحی.' },
  { feature: 'آزمایشگاه هندسی تعاملی', status: 'فعال', tone: 'mint' as const, note: 'رسم با نقطه، خط، پاره و دایره؛ بدون وابستگی به GeoGebra.' },
  { feature: 'چت‌یار ریاضی', status: 'حالت قاعده‌محور', tone: 'amber' as const, note: 'پاسخ‌ها با قواعد آموزشی تولید می‌شوند؛ مدل زبانی جداگانه متصل نیست.' },
  { feature: 'یادداشت‌ها', status: 'فعال · محلی', tone: 'mint' as const, note: 'ذخیره در مرورگر؛ برای همگام‌سازی به پشتیبان نیاز است.' },
  { feature: 'پنل مدرسه', status: 'نمایشی', tone: 'amber' as const, note: 'داده‌های کلاس نمونه‌اند و به سیستم واقعی وصل نیستند.' },
  { feature: 'لیگ و تیم‌ها', status: 'نمایشی / محلی', tone: 'amber' as const, note: 'برای رقابت چندنفره واقعی به پایگاه داده و احراز هویت نیاز است.' },
  { feature: 'پیام‌رسان و گفت‌وگو', status: 'در نقشه‌ی راه', tone: 'neutral' as const, note: 'برای ایمنی کودکان، طراحی عمومی و نظارت‌شده اولویت دارد.' },
  { feature: 'خوانشگر PDF با یادداشت', status: 'در نقشه‌ی راه', tone: 'neutral' as const, note: 'نسخه‌ی فعلی فایل‌های PDF را پردازش نمی‌کند.' },
  { feature: 'اعلان‌های سروری', status: 'نیازمند پشتیبان', tone: 'neutral' as const, note: 'سایت ایستا برای اعلان زمان‌واقعی به سرور نیاز دارد.' },
  { feature: 'گواهی دیجیتال', status: 'ارائه‌نشده', tone: 'neutral' as const, note: 'بدون مجوز رسمی، این سامانه گواهی رسمی صادر نمی‌کند.' },
]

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
