import { Card, SectionHead } from '../components/UI'

const steps = [
  { title: 'اول وضعیتت را بفهم', text: 'یک آزمون تشخیصی کوتاه بگیر. لازم نیست کامل باشد؛ فقط می‌خواهیم نقاط قوت و ضعفت را تقریبی ببینیم.' },
  { title: 'یک مسیر کوتاه را انتخاب کن', text: 'نتیجه‌ی آزمون به فصل‌هایی اشاره می‌کند که بیشترین اهمیت را دارند. می‌توانی همین یک درس را امروز بخوانی.' },
  { title: 'تمرین کوچک و مکرر', text: 'در پایان هر درس، سه تمرین سریع وجود دارد. بعداً می‌توانی از بخش «تمرین و آزمون» آزمون کوتاه‌تری بسازی.' },
]

export function Help() {
  return (
    <div>
      <SectionHead eyebrow="راهنما" title="از کجا شروع کنیم؟" description="این سایت را می‌توانی هم‌زمان با کلاس یا به‌صورت مستقل استفاده کنی." />

      <div className="grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Card key={step.title} className="p-5">
            <div className="flex items-center gap-2">
              <span className="step-num">{index + 1}</span>
              <span className="text-xs font-bold text-muted">گام</span>
            </div>
            <h3 className="mt-3 text-base font-bold">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-7 text-muted">{step.text}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <Card className="p-5">
          <h3 className="text-sm font-bold">پیوندهایش را چطور پیدا کنیم؟</h3>
          <p className="mt-1.5 text-sm leading-6.5 text-muted">
            هر درس، در پایان، به درس قبلی و بعدی همان فصل پیوند دارد. از فهرست فصل‌ها هم می‌توانی مستقیم وارد هر درس شوی. آزمون‌ها و تمرین‌ها به‌صورت خودکار ذخیره می‌شوند.
          </p>
          <div className="mt-4 rounded-2xl bg-surface-2 p-4">
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider">میان‌برهای صفحه</p>
            <ul className="mt-2 space-y-1.5 text-xs text-muted">
              <li>• «پیشرفت من» — نمای کلی آزمون‌ها و تسلط بر فصل‌ها.</li>
              <li>• «آزمایشگاه هندسی» — رسم و اندازه‌گیری تعاملی.</li>
              <li>• «یادداشت‌ها» — ذخیره‌ی نکته‌های شخصی روی دستگاه.</li>
              <li>• «ابزار مطالعه» — تایمر جلسه‌ی مطالعه.</li>
            </ul>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold">چند نکته‌ی مهم</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6.5 text-muted">
            <li>• سایت عمداً سبک است: در حالت آفلاین هم درس‌ها، آزمون‌ها و یادداشت‌ها کار می‌کنند.</li>
            <li>• پاسخ‌های چت‌یار در حالت فعلی قاعده‌محورند؛ پاسخ نهایی را خودت بررسی کن.</li>
            <li>• امتیازها برای شناخت روند طراحی شده‌اند، نه برای مقایسه‌ی توانایی‌های دو نفر.</li>
            <li>• اگر خطا یا ابهامی دیدی، آن را با دقت ثبت کن؛ این کار به بهبود محتوا کمک می‌کند.</li>
          </ul>
        </Card>
      </div>

      <Card className="mt-6 border-dashed border-line p-5">
        <h3 className="text-sm font-bold">گزارش مشکل یا پیشنهاد</h3>
        <p className="mt-1.5 text-sm leading-6.5 text-muted">
          در نسخه‌ی فعلی فرم سروری برای ارسال بازخورد وجود ندارد. اگر بخش خاصی گیج‌کننده است، آن را در یادداشت‌هایت ثبت کن و در نسخه‌ی بعدی به تیم اطلاع بدهیم. برای مشکلات فنی، می‌توانی مرورگر و صفحه‌ی مربوط را هم یادداشت کنی.
        </p>
      </Card>
    </div>
  )
}
