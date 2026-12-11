import { useState } from 'react'
import { Badge, Button, Card, Modal, SectionHead } from '../components/UI'

const articles = [
  {
    id: 'a1',
    title: 'چرا تمرین «حل‌ول‌نکردن» مؤثرتر از کپی کردنِ مسیر است',
    excerpt: 'چطور با تغییر یک عدد در مسئله، هم تسلط بیشتری پیدا کنیم و هم به خاطر سپردنِ فرمول فقط به‌خاطر آزمون پرهیز کنیم.',
    minutes: 6,
    tag: 'روش یادگیری',
    body: [
      'وقتی مسئله‌ای را حل می‌کنیم، مغز سه کار می‌کند: اول الگو را تشخیص می‌دهد، بعد مراحل را به‌ترتیب می‌چیند و در نهایت نتیجه را بررسی می‌کند. اگر مسیر را فقط یک‌بار دنبال کنیم، احتمالاً فردا دوباره از صفر شروع می‌کنیم.',
      'یک تمرین کارآمد این است که پس از حل مسئله‌ای، یک عدد را عوض کنیم و ببینیم کدام مراحل می‌مانند. مثلاً در مسئله‌ی قند، مولّد را از ۲۵ به ۱۶ تغییر بده؛ همان الگوی گرد کردن حفظ می‌شود اما عدد نهایی عوض می‌شود. این کار به مغز می‌آموزد که روش را بشناسد، نه فقط جواب را به خاطر بسپارد.',
      'برای این کار به ابزار لازم نداری: یک دفترچه و یک مسئله‌ی ساده کافی است. اول حل کن، بعد یک عدد را عوض کن، بعد توضیح کن چه چیزی تغییر کرد.',
    ],
  },
  {
    id: 'a2',
    title: 'خطا را چطور «داده» کنیم، نه «تهدید»',
    excerpt: 'راهی عملی برای ثبت خطاهای رایج و استفاده از آن‌ها برای انتخاب تمرین بعدی.',
    minutes: 5,
    tag: 'یادگیری مؤثر',
    body: [
      'خطا یک نشانه است، نه یک داوری درباره‌ی توانایی تو. اگر همان نوع خطا را دو بار در دو مسئله مختلف مرتب کرده‌ای، احتمالاً یک الگوی فکری است که نیاز به تمرین دارد.',
      'راه ساده: در یادداشت خود یک ستون کوچک بساز با سه سرستون: «نوع خطا»، «مثال»، «قاعده‌ی جلوگیری». مثلاً نوع خطا: «جمع کردن ریشه‌های غیرهم‌نوع»؛ مثال: $\\sqrt{2}+\\sqrt{3}$ را نمی‌توان به $\\sqrt{5}$ رساند؛ قاعده: ابتدا هر ریشه را گرد کن.',
      'وقتی در آزمون دوباره همان خطا را دیدی، آن را پاک نکن؛ فقط به ستون جدید اضافه کن. تکرار همان خطا نشان می‌دهد که هنوز الگو عوض نشده است.',
    ],
  },
  {
    id: 'a3',
    title: 'برنامه‌ریزی ۲۵ دقیقه‌ای برای ریاضی',
    excerpt: 'چرا یک جلسه‌ی کوتاه و منظم، بهتر از چند ساعت پراکنده است.',
    minutes: 4,
    tag: 'زمان‌بندی',
    body: [
      'ریاضی مهارت ترکیبی است؛ برای تثبیت یک مفهوم به تمرین تکراری نیاز داری، اما تمرین بی‌فاصله بدون مرور، خسته‌کننده می‌شود. یک بلوک ۲۵ دقیقه‌ای با وقفه‌ی کوتاه معمولاً از دو ساعت پراکنده مؤثرتر است.',
      'ترتیب پیشنهادی برای یک جلسه: ۵ دقیقه مرور فرمول‌های فصل، ۱۵ دقیقه حل تمرین‌ها، ۵ دقیقه بررسی خطاها و ثبت یک یادداشت. اگر جلسه‌ای نیمه‌کاره ماند، آن را تمام نکن؛ فقط برای جلسه‌ی بعد یک نقطه‌ی شروع مشخص بگذار.',
    ],
  },
]

export function Articles() {
  const [openId, setOpenId] = useState<string | null>(null)
  const openArticle = articles.find((article) => article.id === openId) ?? null

  return (
    <div>
      <SectionHead eyebrow="مرکز مقاله" title="یادداشت‌های آموزشی" description="این بخش در نسخه‌ی فعلی حاوی یادداشت‌های راهنمای آموزشی است؛ مقالات علمی منتشرشده با بازبینی و ذکر منبع در نسخه‌های بعدی اضافه می‌شوند." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <Card key={article.id} className="p-5">
            <Badge tone="violet">{article.tag}</Badge>
            <h3 className="mt-3 text-base font-bold leading-7">{article.title}</h3>
            <p className="mt-1.5 text-sm leading-7 text-muted">{article.excerpt}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted">{article.minutes} دقیقه مطالعه</span>
              <Button variant="ghost" className="!min-h-[38px] !px-3" onClick={() => setOpenId(article.id)}>خواندن</Button>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-5">
        <p className="text-sm font-bold">نکته‌ی انتشار</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          برای انتشار محتوای آموزشی عمومی، متن و فرمول‌ها باید پیش از انتشار بررسی شود و در صورت استفاده از منبع، نام منبع و مجوز انتشار ذکر شود. در نسخه‌ی فعلی، این صفحه فقط یادداشت‌های راهنماست.
        </p>
      </div>
      <Modal open={Boolean(openArticle)} title={openArticle?.title ?? ''} onClose={() => setOpenId(null)}>
        {openArticle ? (
          <div className="space-y-3">
            <Badge tone="violet">{openArticle.tag}</Badge>
            {openArticle.body.map((paragraph) => <p key={paragraph} className="text-sm leading-8">{paragraph}</p>)}
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
