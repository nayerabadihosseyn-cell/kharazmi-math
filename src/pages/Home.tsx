import { Link } from 'react-router-dom'
import { Badge, Button, Card, MathBlock, SectionHead } from '../components/UI'
import { chapters } from '../data/curriculum'

const features = [
  {
    icon: '🗺️',
    title: 'مسیر یادگیری روشن',
    text: 'هر فصل به درس‌ها، مثال و تمرین تقسیم شده است. می‌توانی از هر درس، همین‌جا شروع کنی.',
    tone: 'primary',
  },
  {
    icon: '🎯',
    title: 'آزمون تشخیصی',
    text: 'با چند سؤال کوتاه، سطح پایه‌ات را می‌سنجیم و درس‌های اولویت‌دار را پیشنهاد می‌دهیم.',
    tone: 'accent',
  },
  {
    icon: '📐',
    title: 'آزمایشگاه هندسی',
    text: 'نقاط، خطوط و دایره را روی شبکه بکش؛ طول و زاویه‌ها را همان لحظه ببین.',
    tone: 'mint',
  },
  {
    icon: '💬',
    title: 'راهنمای گام‌به‌گام',
    text: 'به‌جای فاش کردن همه‌ی پاسخ، با سرنخ و سؤال راهنما آرام‌آرام می‌رسیم به نتیجه.',
    tone: 'violet',
  },
  {
    icon: '📝',
    title: 'یادداشت‌های آفلاین',
    text: 'نکته‌های خودت را بنویس، برچسب بزن و بعداً پیدا کن. همه‌چیز روی همین دستگاه می‌ماند.',
    tone: 'amber',
  },
  {
    icon: '⏱️',
    title: 'تمپوی مطالعه',
    text: 'جلسه‌ی تمرکز با وقفه‌ی کوتاه؛ زمان مطالعه‌ات خودکار ثبت می‌شود.',
    tone: 'mint',
  },
]

export function Home() {
  const totalLessons = chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0)
  return (
    <div>
      <section className="hero">
        <div className="hero-card p-6 sm:p-9">
          <Badge tone="accent">پایه سوم · مباحث فصل‌بندی‌شده</Badge>
          <h1 className="mt-4">ریاضی را با <span className="text-primary">فهم</span> یاد بگیر، نه با حفظ.</h1>
          <p className="hero-lede mt-3">
            ریاضی‌یار نهم یک مسیر آموزشی کامل است: توضیح مفهوم، نمونه‌ی حل‌شده، تمرین تعاملی، آزمون و پیگیری پیشرفت. همه‌ی محتوا رایگان و بدون نیاز به اشتراک پولی.
          </p>
          <div className="hero-actions">
            <Link to="/diagnostic">
              <Button variant="primary" className="!px-5 !py-3">
                شروع با آزمون تشخیصی
              </Button>
            </Link>
            <Link to="/curriculum">
              <Button variant="ghost" className="!px-5 !py-3">
                مشاهده‌ی فهرست درس‌ها
              </Button>
            </Link>
          </div>
          <div className="hero-proof">
            <span><strong>{chapters.length}</strong> فصل</span>
            <span><strong>{totalLessons}</strong> درس</span>
            <span><strong>رایگان</strong> برای همیشه</span>
            <span><strong>آفلاین</strong> برای یادداشت‌ها</span>
          </div>
        </div>
        <div className="card p-6 sm:p-7 flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">مسیر پیشنهادی</p>
              <h2 className="mt-1 text-lg">از تشخیص تا تسلط</h2>
            </div>
            <Badge tone="mint">۵ گام</Badge>
          </div>
          <ol className="mt-5 space-y-4">
            {[
              { step: '۱', title: 'آزمون تشخیصی', text: '۱۰–۱۲ سؤال کوتاه برای نقشه‌برداری از وضعیت.' },
              { step: '۲', title: 'شناسایی نقاط ضعف', text: 'تحلیل پاسخ‌ها بر اساس مبحث و نوع خطا.' },
              { step: '۳', title: 'درس هدفمند', text: 'توضیح مفهوم، فرمول و نمونه‌ی گام‌به‌گام.' },
              { step: '۴', title: 'تمرین و آزمایشگاه', text: 'تمرین تعاملی و رسم هندسی برای تقویت مفهوم.' },
              { step: '۵', title: 'آزمون دوباره', text: 'بازآزمون و ثبت پیشرفت؛ قدم بعدی خودکار پیشنهاد می‌شود.' },
            ].map((item) => (
              <li key={item.step} className="flex gap-3">
                <span className="step-num">{item.step}</span>
                <div>
                  <p className="font-bold text-sm">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-auto pt-6">
            <div className="rounded-2xl bg-surface-2 p-4">
              <p className="text-xs font-bold text-muted">نکته</p>
              <p className="mt-1 text-sm leading-6 text-ink-soft">
                برای تمرین بیشتر، می‌توانی هم‌زمان از آزمون‌های فصل‌های قبلی استفاده کنی. پیشرفت‌ات به‌صورت محلی ذخیره می‌شود.
              </p>
            </div>
          </div>
        </div>
      </section>

      <SectionHead
        eyebrow="چرا ریاضی‌یار"
        title="ابزارهایی که هر جلسه را مؤثرتر می‌کنند"
        description="همه‌ی این بخش‌ها در همین سایت و بدون نیاز به حساب پولی در دسترس‌اند."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} className="p-5">
            <div className={`icon-badge ${feature.tone === 'primary' ? '' : feature.tone === 'mint' ? 'mint' : feature.tone === 'violet' ? 'violet' : 'accent'}`}>
              <span aria-hidden="true">{feature.icon}</span>
            </div>
            <h3 className="mt-3.5">{feature.title}</h3>
            <p className="mt-1 text-sm leading-6.5 text-muted">{feature.text}</p>
          </Card>
        ))}
      </div>

      <section className="mt-2">
        <SectionHead
          eyebrow="نمونه‌ای از محتوا"
          title="چطور یک درس این‌طور خوانده می‌شود؟"
          description="هر درس با توضیح کوتاه شروع می‌شود، سپس فرمول‌ها و نمونه‌ها می‌آیند؛ در پایان تمرین و پرسش‌های سریع."
        />
        <div className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
          <Card className="p-6">
            <p className="text-sm font-bold text-muted">درس نمونه · فصل ۱</p>
            <h3 className="mt-1">مفهوم مجموعه</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              مجموعه مجموعه‌ای از اشیای مشخص و متمایز است. برای نوشتن آن دو روش داریم: روش شمارشی و روش تفسیری.
            </p>
            <MathBlock latex={String.raw`A=\{x \mid x \in \mathbb{N},\ 1 \le x \le 5\}`} />
            <div className="mt-3 flex gap-2">
              <Badge tone="primary">n(A) = ۵</Badge>
              <Badge tone="mint">۵ عضو</Badge>
            </div>
          </Card>
          <Card className="p-6">
            <p className="text-sm font-bold text-muted">در پایان هر درس</p>
            <ul className="mt-2 space-y-2 text-sm text-ink-soft">
              <li className="flex gap-2"><span aria-hidden="true">✓</span> سه تمرین سریع با بازخورد فوری</li>
              <li className="flex gap-2"><span aria-hidden="true">✓</span> امتیاز و ذخیره‌ی نتیجه</li>
              <li className="flex gap-2"><span aria-hidden="true">✓</span> پیشنهاد قدم بعدی</li>
            </ul>
          </Card>
        </div>
      </section>
    </div>
  )
}
