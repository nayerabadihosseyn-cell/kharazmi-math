import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import { Badge, Button, Card, MathInline, SectionHead } from '../components/UI'

type Message = { id: string; role: 'user' | 'bot'; text: string }

function buildReply(text: string): string {
  const normalized = text.replace(/\s+/g, ' ')
  if (/راهنما|توضیح|توضیح‌|بگو|چطور|چجوری/.test(normalized)) {
    if (/قند|ریشه|√/.test(normalized)) {
      return 'اول عدد را به شکل $a^2 \\cdot b$ تبدیل کن، سپس $\\sqrt{a^2b}=a\\sqrt{b}$ را اعمال کن. مثلاً $\\sqrt{50}=\\sqrt{25\\cdot 2}=5\\sqrt{2}$. کدام عدد را گرد کنیم؟'
    }
    if (/توان/.test(normalized)) {
      return 'برای ضرب دو توان با پایه‌ی یکسان، توان‌ها را جمع می‌کنیم: $a^m \\cdot a^n = a^{m+n}$. برای تقسیم، توان‌ها را کم می‌کنیم. اول پایه‌ها را بررسی کن.'
    }
    if (/مجموعه/.test(normalized)) {
      return 'برای نوشتن مجموعه، اعضا را جدا با کاما بنویس. اگر اعضا را با یک شرط توصیف می‌کنی، از روش تفسیری استفاده کن؛ مثلاً برای مجموعه‌ی اعداد فرد می‌توان شرط «عدد فرد» را نوشت.'
    }
    if (/مثلث|سینوس|کسینوس|تانژانت/.test(normalized)) {
      return 'اول مثلث را بکش و پهلو را عمود بگذار. سینوس = مقابل/پرکیض، کسینوس = هم‌پایه/پرکیض. اگر یکی را پیدا کردی، سؤال بعدی را بپرس.'
    }
    if (/دایره|محیط|مساحت/.test(normalized)) {
      return 'برای محیط از $C=2\\pi r$ و برای مساحت از $S=\\pi r^2$ استفاده کن. اگر قطر داده شده، اول نصف‌قطر را نصفش کن.'
    }
    return 'بگو دقیق‌تر کدام بخش گیجت کرده، تا راهنمای کوتاه‌تر بدم. مثلاً: «قید مطلق در ریشه دوم» یا «چطور سینوس را از مثلث پیدا کنم؟».'
  }

  if (/گام بعدی|قدم بعدی|ادامه/.test(normalized)) {
    return 'حالا یک تمرین کوچک: از این دو مثال یکی را انتخاب کن و مرحله‌به‌مرحله حل کن. اگر خواستی، اول نمایش می‌دم و بعد پاسخ را پنهان می‌کنم.'
  }
  if (/حل کن|جواب/.test(normalized)) {
    return 'به‌جای فاش کردن جواب، اول بگو کدام فرمول را به کار می‌بری؛ بعد یک قدم کمک می‌کنم. ریاضی با «اول فکر کن، بعد محاسبه» یاد گرفته می‌شود.'
  }
  if (/اشتباه|خطا/.test(normalized)) {
    return 'خطا بخشی از یادگیری است. دو خطای رایج در این فصل‌ها: جمع کردن ریشه‌های غیرهم‌نوع و گسترش $(a+b)^2$ به‌صورت $a^2+b^2$. کدام یکی را دیدی؟'
  }
  if (/آزمون|تمرین/.test(normalized)) {
    return 'بهترین تمرین، تمرین کوتاه و مکرر است. می‌توانی از «تمرین و آزمون» یک آزمون ۵ سؤالی بسازی یا از «آزمایشگاه هندسی» برای رسم تمرین کنی.'
  }
  return 'من در حالت فعلی یک راهنمای قاعده‌محور هستم؛ می‌توانم مفاهیم را مرحله‌به‌مرحله توضیح دهم. بفرما: «چطور ...؟».'
}

export function Tutor() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'bot', text: 'سلام! من اینجا هستم تا در فهم مفاهیم کمک کنم. به‌جای دادن فوری جواب، اول سرنخ می‌دهم؛ اگر خواستی، مرحله‌به‌مرحله ادامه می‌دهیم.' },
  ])
  const [input, setInput] = useState('')
  const [topic, setTopic] = useState('all')
  const logRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((previous) => [...previous, { id: `u-${Date.now()}`, role: 'user', text: trimmed }])
    setInput('')
    const topicLabel = topic === 'all' ? '' : ` (در مبحث «${chapters.find((chapter) => chapter.id === topic)?.title}»)`
    const reply = `${buildReply(trimmed)}${topicLabel}`
    window.setTimeout(() => {
      setMessages((previous) => [...previous, { id: `b-${Date.now()}`, role: 'bot', text: reply }])
    }, 450)
  }

  const suggestions = [
    'قید مطلق در ریشه دوم چیست؟',
    'چطور دو توان را ضرب کنم؟',
    'مثلث قائم را برای یافتن سینوس چطور برچسب می‌زنم؟',
    'مساحت دایره را از محیط تشخیص می‌دهم؟',
  ]

  return (
    <div>
      <SectionHead
        eyebrow="راهنمای گام‌به‌گام"
        title="چت‌یار ریاضی"
        description="می‌توانی درباره‌ی هر مفهوم بپرسی. در این نسخه، پاسخ‌ها با قواعد آموزشی تولید می‌شوند؛ پاسخ نهایی را همیشه فوراً نشان نمی‌دهم."
      />

      <div className="chat-shell">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-bold text-muted" htmlFor="tutor-topic">مبحث</label>
            <select id="tutor-topic" className="select !w-auto !min-w-[200px]" value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="all">همه‌ی مباحث</option>
              {chapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>{chapter.number}. {chapter.title}</option>
              ))}
            </select>
            <Badge tone="amber">راهنمای قاعده‌محور</Badge>
            <span className="ml-auto text-[11px] text-muted">پاسخ نهایی را خودت تأیید کن</span>
          </div>
        </Card>

        <div className="chat-log mt-4" ref={logRef} aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`chat-bubble ${message.role === 'user' ? 'user' : 'bot'}`}>
              {message.role === 'bot' ? (
                <span className="whitespace-pre-line">
                  <MathInline>{message.text}</MathInline>
                </span>
              ) : (
                <span>{message.text}</span>
              )}
            </div>
          ))}
        </div>

        <div className="chat-suggestions">
          {suggestions.map((suggestion) => (
            <button key={suggestion} className="suggestion" onClick={() => send(suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>

        <form
          className="mt-3 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            send(input)
          }}
        >
          <input
            className="flex-1 rounded-xl border border-line bg-surface px-4 py-3 text-right focus:border-primary"
            placeholder="سؤال خود را بنویس…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="پیام"
          />
          <Button variant="primary" type="submit" className="!px-5 !py-3">ارسال</Button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span>این راهنما در حالت فعلی بدون اتصال به مدل زبانی کار می‌کند.</span>
          <Link to="/quiz">برو سراغ تمرین</Link>
        </div>
      </div>
    </div>
  )
}
