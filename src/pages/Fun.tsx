import { Badge, Card, SectionHead } from '../components/UI'

const facts = [
  {
    tag: 'تاریخ ریاضی',
    title: 'نماد صفر، فقط یک «هیچ» نیست',
    text: 'نماد صفر برای نوشتن عدد و همچنین برای نشان‌دادن جای خالی در عددی مثل ۱۰۲ حیاتی است. پذیرش این نماد به‌صورت نظام‌مند در سنت‌های ریاضی هند و در متون ریاضی اسلامی گسترش یافت و محاسبات را از دل‌دل‌زدگی‌های شمارش پایه‌ای آزاد کرد.',
    source: 'MacTutor · History of Mathematics',
    href: 'https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/',
  },
  {
    tag: 'هندسه',
    title: 'مثلث قائم، یکی از قدیمی‌ترین ابزارهای اندازه‌گیری',
    text: 'رابطه‌ی میان سه ضلع مثلث قائم از کهن‌ترین نتایج هندسه است. در متون یونان باستان به پیثاگوراس نسبت داده می‌شود، اما اثبات‌ها و نسخه‌هایی از این رابطه در سنت‌های ریاضی چین نیز یافت می‌شود.',
    source: 'Stanford Encyclopedia of Philosophy',
    href: 'https://plato.stanford.edu/entries/pythagorean-theorem/',
  },
  {
    tag: 'عدد',
    title: 'هر عدد طبیعی، یک «دستور آشپزی» یکتا دارد',
    text: 'قضیه‌ی اساسی حساب اندازه‌گیری می‌گوید هر عدد طبیعی بزرگ‌تر از ۱ را می‌توان به‌شکل ضریب اعداد اول نوشت و این نوشتار (به‌ترتیب صعودی) یکتا است. مثلاً ۶۰ = ۲²·۳·۵ و راه دیگری برای تجزیه‌اش وجود ندارد.',
    source: 'Encyclopaedia Britannica',
    href: 'https://www.britannica.com/science/fundamental-theorem-of-arithmetic',
  },
  {
    tag: 'عدد',
    title: 'π را نمی‌توان «دقیق» با عددی نوشت',
    text: 'عدد π نامی دارد برای نسبت محیط دایره به قطر. هیچ عددی که به‌صورت کسر دو عدد صحیح نوشته شود، دقیقاً برابر π نیست؛ بنابراین در محاسبات، با دقت مناسب آن را تقریب می‌زنیم.',
    source: 'MacTutor · Approximations to Pi',
    href: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Pi_approximations/',
  },
  {
    tag: 'ریاضی‌دان ایرانی',
    title: 'خیام و مسئله‌های هندسی',
    text: 'خیام (۱۰۴۸–۱۱۳۱) در ریاضیات به مسائل هندسی، چندجذری و طبقه‌بندی معادلات سوم درجه پرداخت؛ راه‌حل‌هایی که برای برخی از این معادلات پیشنهاد داد، هندسی بود. او از چند ریاضی‌دانی است که کارش پل میان ریاضیات ایران و جهان اسلامی شد.',
    source: 'MacTutor · Omar Khayyam',
    href: 'https://mathshistory.st-andrews.ac.uk/Biographies/Khayyam/',
  },
  {
    tag: 'احتمال',
    title: 'احتمال، دقیقاً آن نیست که «به‌ظاهر» است',
    text: 'اگر یک سکه‌ی عادلانه را ۱۰۰ بار پرتاب کنیم، تعداد شیر و صورت‌ها لزوماً دقیقاً ۵۰–۵۰ نمی‌شود؛ اما با افزایش تعداد پرتاب‌ها، نسبت هر یک به ۵۰٪ نزدیک‌تر می‌شود. این ایده پایه‌ی بسیاری از آمار و تصمیم‌گیری است.',
    source: 'Encyclopaedia Britannica',
    href: 'https://www.britannica.com/science/probability-theory',
  },
]

export function Fun() {
  return (
    <div>
      <SectionHead eyebrow="کنجکاوی" title="آیا می‌دانید؟" description="چند دانستنی کوتاه و معتبر درباره‌ی ریاضی؛ برای کنجکاوی، نه برای جایگزینی درس." />
      <div className="grid gap-4 md:grid-cols-2">
        {facts.map((fact) => (
          <Card key={fact.title} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <Badge tone="violet">{fact.tag}</Badge>
              <span className="text-[11px] text-muted">منبع: {fact.source}</span>
            </div>
            <h3 className="mt-3 text-base font-bold leading-7">{fact.title}</h3>
            <p className="mt-1.5 text-sm leading-7 text-muted">{fact.text}</p>
            <a className="mt-3 inline-flex items-center gap-1 text-xs font-semibold" href={fact.href} target="_blank" rel="noreferrer">
              مطالعه‌ی بیشتر ↗
            </a>
          </Card>
        ))}
      </div>
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-5">
        <p className="text-sm font-bold">چرا این‌جا؟</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          این بخش قرار نیست جای درس‌ها را بگیرد. هدفش نشان دادن این است که ریاضی فقط مجموعه‌ای از تمرین نیست؛ رشته‌ای از ایده‌های انسانی است که می‌توانی آن را با کنجکاوی دنبال کنی.
        </p>
      </div>
    </div>
  )
}
