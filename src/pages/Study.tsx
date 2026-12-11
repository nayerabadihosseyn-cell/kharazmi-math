import { useCallback, useEffect, useRef, useState } from 'react'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, ProgressRing, SectionHead, Stat } from '../components/UI'
import { formatDuration } from '../lib/storage'

const MODES = [
  { id: 'focus', label: 'تمرکز', minutes: 25, hint: 'بدون قطع کردن؛ اگر ذهنت پرید، نفس عمیق بکش و برگرد.' },
  { id: 'review', label: 'مرور', minutes: 15, hint: 'برای مرور یادداشت‌ها و فرمول‌ها.' },
  { id: 'break', label: 'استراحت', minutes: 5, hint: 'بلند شو، آب بخور، چند دقیقه دور از صفحه.' },
] as const

type ModeId = (typeof MODES)[number]['id']

export function Study() {
  const { state, update } = useAppState()
  const [modeId, setModeId] = useState<ModeId>('focus')
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const audioRef = useRef<AudioContext | null>(null)

  const mode = MODES.find((item) => item.id === modeId) ?? MODES[0]
  const total = mode.minutes * 60

  useEffect(() => {
    setRemaining(total)
    setRunning(false)
  }, [modeId])

  const complete = useCallback(() => {
    if (modeId === 'break') return
    update((previous) => ({
      ...previous,
      sessions: [
        {
          id: `s-${Date.now().toString(36)}`,
          startedAt: Date.now() - mode.minutes * 60_000,
          endedAt: Date.now(),
          minutes: mode.minutes,
          mode: modeId === 'focus' ? 'focus' : 'review',
        },
        ...previous.sessions,
      ],
    }))
    if (soundEnabled) {
      try {
        const context = audioRef.current ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        audioRef.current = context
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = 660
        gain.gain.setValueAtTime(0.0001, context.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.6)
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start()
        oscillator.stop(context.currentTime + 0.65)
      } catch {
        /* صدا در برخی مرورگرها ممکن نیست */
      }
    }
  }, [modeId, soundEnabled, update])

  useEffect(() => {
    if (!running || remaining === 0) return
    const timer = window.setTimeout(() => {
      if (remaining <= 1) {
        setRemaining(0)
        setRunning(false)
        complete()
      } else {
        setRemaining(remaining - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [running, remaining, complete])


  const toggle = () => {
    if (remaining === 0) setRemaining(total)
    setRunning((value) => !value)
  }

  const reset = () => {
    setRunning(false)
    setRemaining(total)
  }

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const progress = total ? ((total - remaining) / total) * 100 : 0

  return (
    <div>
      <SectionHead eyebrow="ابزار مطالعه" title="تمپوی تمرکز" description="تایمر ساده برای جلسه‌ی مطالعه؛ پایان جلسه به‌صورت خودکار در تاریخچه ثبت می‌شود. این ابزار ادعای سنجش تمرکز نمی‌کند." />

      <div className="study-grid">
        <Card className="p-6 sm:p-8">
          <div className="flex flex-wrap gap-2">
            {MODES.map((item) => (
              <button
                key={item.id}
                onClick={() => setModeId(item.id)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  modeId === item.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface-2 text-muted'
                }`}
              >
                {item.label} · {item.minutes} دقیقه
              </button>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center">
            <ProgressRing value={progress} size={230} label={running ? 'در حال پیش رفت' : remaining === 0 ? 'تمام شد' : 'پیشرفت جلسه'} />
            <p className="timer-display mt-4">{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</p>
            <p className="mt-2 text-sm text-muted">{mode.hint}</p>
          </div>
          <div className="timer-controls">
            <Button variant={running ? 'ghost' : 'primary'} className="!px-6 !py-3" onClick={toggle}>
              {running ? 'مکث' : remaining === 0 ? 'شروع دوباره' : 'شروع'}
            </Button>
            <Button variant="ghost" className="!px-5 !py-3" onClick={reset}>بازنشانی</Button>
          </div>
          <label className="mt-6 flex items-center gap-3 text-sm text-muted">
            <input type="checkbox" className="accent-primary" checked={soundEnabled} onChange={(event) => setSoundEnabled(event.target.checked)} />
            صدای کوتاه در پایان جلسه
          </label>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">جلسه‌ی امروز</h3>
              <Badge tone="mint">{state.sessions.length} جلسه</Badge>
            </div>
            <p className="mt-3 text-3xl font-black">
              {state.sessions.reduce((sum, session) => sum + session.minutes, 0)}<span className="text-base text-muted"> دقیقه</span>
            </p>
            <p className="mt-1 text-xs text-muted">جمع کل جلسه‌های ثبت‌شده در این دستگاه</p>
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-bold">تاریخچه</h3>
            <div className="mt-3 max-h-72 overflow-auto space-y-2">
              {state.sessions.length ? (
                [...state.sessions].sort((a, b) => b.startedAt - a.startedAt).slice(0, 12).map((session) => (
                  <div key={session.id} className="flex items-center justify-between gap-3 border-b border-line/60 pb-2 text-sm last:border-0">
                    <span className="text-muted">{formatLocalDate(session.startedAt)}</span>
                    <span className="font-semibold">{session.minutes} دقیقه</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">هنوز جلسه‌ای ثبت نشده. یک تایمر کوتاه را شروع کن.</p>
              )}
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="text-sm font-bold">آمار ساده</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Stat value={state.sessions.filter((session) => session.mode === 'focus').length} label="جلسه‌ی تمرکز" />
              <Stat value={state.sessions.filter((session) => session.mode === 'review').length} label="جلسه‌ی مرور" />
              <Stat value={Math.round(state.sessions.reduce((sum, session) => sum + session.minutes, 0) / Math.max(state.sessions.length, 1))} label="میانگین (دقیقه)" />
              <Stat value={formatDuration(state.sessions.reduce((sum, session) => sum + session.minutes * 60, 0))} label="زمان کل" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function formatLocalDate(timestamp: number): string {
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(timestamp))
}
