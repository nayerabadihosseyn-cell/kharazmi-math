import { Link } from 'react-router-dom'
import { Badge, Card, SectionHead } from '../components/UI'

const timeline = [
  { period: 'حدود ۳۰۰۰ پیش از میلاد', title: 'بابل و مصر', text: 'جدول‌های ضرب و تقسیم، قوانین مساحت زمین و نجوم. ریاضی به‌صورت ابزاری برای کشاورزی، ساختمان و تقویم استفاده می‌شد.' },
  { period: 'قرن‌های ششم تا چهارم پیش از میلاد', title: 'یونان باستان', text: 'انتقال از «محاسبه» به «اثبات». اسطوره‌ای‌ها و قضایا هندسی روشن می‌شود؛ مثلثات و اعداد بی‌Rational موضوع بحث می‌شوند.' },
  { period: 'قرن‌های ۵ تا ۱۲ میلادی', title: 'هند و جهان اسلامی', text: 'نظام دهده‌ای، صفر، جبر و ریاضیات ریاضی‌دانان هند. در جهان اسلامی، متون ریاضی با ترجمه و نوشتن تازه‌اند و به بنای اروپای رنسانس تبدیل می‌شوند.' },
  { period: 'قرن‌های ۱۳ تا ۱۵ میلادی', title: 'ایران و خوارزم', text: 'ریاضی‌دانانی مانند خیام و ابو ایحان بلخی به مسائل هندسی، چندجذری و اعداد می‌پرداختند. کتاب‌های آموزشی و بازپرسی‌های محلی، ریاضی را زنده نگه داشت.' },
  { period: 'قرن‌های ۱۷ تا ۱۹ میلادی', title: 'تحلیل و هندسه تحلیلی', text: 'تفاضل و انتگرال، مختصات و معادلات، ابزارهایی شدند که فیزیک و مهندسی مدرن را پشت سر گرفتند. ریاضی به زبان مدل‌سازی تبدیل شد.' },
  { period: 'قرن ۲۰ میلادی', title: 'ریاضیات مدرن', text: 'ساختارها، منطق و اثبات‌های انتزاعی‌تر. ریاضیات امروز همچنان به‌صورت همزمان ابزار محاسبه، زبان علم و روش فکر است.' },
]

const iranians = [
  { name: 'ابو ایحان بلخی', years: '۹۸۰–۱۰۳۷', text: 'به‌ویژه در هندسه و نظریه اعداد؛ از دانشمندانی است که نتایج ریاضی را با آزمایش و پیگیردن آن‌ها توضیح می‌داد.' },
  { name: 'خیام', years: '۱۰۴۸–۱۱۳۱', text: 'در طبقه‌بندی معادلات سوم درجه و راه‌حل‌های هندسی آن‌ها، چندجذری و هندسه، مسائلی را مطرح کرد که مسیر پژوهش‌های بعدی را باز کرد.' },
  { name: 'عبدالرحمن الصاخبی', years: 'قرن ۹', text: 'در هندسه، مثلثات و تقویم، و از جوانب اصلی ریاضیات در دوره‌ی گلستانی اسلامی بود.' },
]

export function History() {
  return (
    <div>
      <SectionHead eyebrow="بافت تاریخی" title="ریاضی از دل کجا آمده است؟" description="نخستین لایه‌های ریاضیات، از محاسبه‌ی عملی تا اثبات انتزاعی. این خط زمان نمادین است؛ تاریخ دقیق هر ایده پیچیده‌تر از این است." />
      <div className="relative">
        <div className="absolute right-6 top-2 bottom-2 w-px bg-line md:right-[calc(50%-1px)]" aria-hidden="true" />
        <div className="space-y-5">
          {timeline.map((item) => (
            <div key={item.title} className="relative grid gap-4 md:grid-cols-[1fr_auto_1fr]">
              <div className="md:text-left">
                <span className="inline-block rounded-full bg-surface px-3 py-1 text-[11px] font-bold text-muted ring-1 ring-line" style={{ marginLeft: 'auto' }}>{item.period}</span>
              </div>
              <div className="flex justify-center md:justify-start">
                <span className="z-10 grid h-4 w-4 place-items-center rounded-full border-2 border-primary bg-surface" />
              </div>
              <Card className="p-5 md:text-left">
                <h3 className="text-base font-bold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-7 text-muted">{item.text}</p>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <SectionHead eyebrow="تواریخ ایران" title="چند نام از میان ریاضی‌دانان ایرانی" />
      <div className="grid gap-4 sm:grid-cols-3">
        {iranians.map((person) => (
          <Card key={person.name} className="p-5">
            <Badge tone="mint">{person.years}</Badge>
            <h3 className="mt-3 text-base font-bold">{person.name}</h3>
            <p className="mt-1.5 text-sm leading-7 text-muted">{person.text}</p>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-xs leading-6 text-muted">
        برای مطالعه‌ی دقیق‌تر، می‌توانی از آرشیو تاریخ ریاضیات دانشگاه استاندرپ (MacTutor) و مطالب مرورگری معتبر درباره‌ی تاریخ هندسه استفاده کنی.
        <Link to="/fun" className="mr-2">مقالات کنجکاوی ↗</Link>
      </p>
    </div>
  )
}
