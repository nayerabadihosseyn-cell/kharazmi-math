import { useState } from 'react'
import { Badge, Button, Card, EmptyState, SectionHead } from '../components/UI'
import { useAppState } from '../hooks/useAppState'
import { uid } from '../lib/storage'

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let index = 0; index < 6; index += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)]
  return code
}

export function Teams() {
  const { state, update } = useAppState()
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const teams = state.teams
  const selected = teams.find((team) => team.id === selectedId) ?? null
  const myAttempts = state.attempts.length

  const createTeam = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const team = { id: uid('team'), name: trimmed, code: makeCode(), memberIds: ['local-user'], goal: 10, createdAt: Date.now() }
    update((previous) => ({ ...previous, teams: [team, ...previous.teams] }))
    setSelectedId(team.id)
    setName('')
    setMessage('تیم ساخته شد. کد دعوت را با دوستان به اشتراک بگذار.')
  }

  const joinTeam = () => {
    const code = joinCode.trim().toUpperCase()
    const team = teams.find((item) => item.code === code)
    if (!team) {
      setMessage('تیمی با این کد پیدا نشد. کد را دوباره بررسی کن.')
      return
    }
    if (team.memberIds.includes('local-user')) {
      setMessage('شما قبلاً عضو این تیم هستید.')
      return
    }
    if (team.memberIds.length >= 4) {
      setMessage('این تیم پر از اعضا است (حداکثر چهار نفر).')
      return
    }
    update((previous) => ({
      ...previous,
      teams: previous.teams.map((item) => (item.id === team.id ? { ...item, memberIds: [...item.memberIds, 'local-user'] } : item)),
    }))
    setSelectedId(team.id)
    setJoinCode('')
    setMessage('به تیم پیوستید.')
  }

  const updateGoal = (goal: number) => {
    if (!selected) return
    update((previous) => ({
      ...previous,
      teams: previous.teams.map((team) => (team.id === selected.id ? { ...team, goal: Math.max(1, goal) } : team)),
    }))
  }

  const leaveTeam = () => {
    if (!selected) return
    update((previous) => ({
      ...previous,
      teams: previous.teams.map((team) => (team.id === selected.id ? { ...team, memberIds: team.memberIds.filter((id) => id !== 'local-user') } : team)),
    }))
    setSelectedId(null)
    setMessage('از تیم خارج شدید. برای دیدن تیم‌های دیگر می‌توانید کد دعوت را وارد کنید.')
  }

  return (
    <div>
      <SectionHead
        eyebrow="یادگیری گروهی"
        title="تیم‌های درسی"
        description="با حداکثر چهار نفر یک تیم بساز و روی یک هدف مشترک کار کنید. در نسخه‌ی محلی، اعضا و چالش‌ها فقط روی همین دستگاه نگه داشته می‌شوند."
      />

      <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
        <Card className="p-5">
          <h3 className="text-sm font-bold">تیم جدید</h3>
          <label className="field-label mt-3" htmlFor="team-name">نام تیم</label>
          <input id="team-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="مثلاً: گروه قندها" />
          <Button variant="primary" className="mt-3 w-full !min-h-[44px]" onClick={createTeam}>ساخت تیم</Button>
          <p className="mt-3 text-[11px] leading-5 text-muted">هر تیم حداکثر چهار عضو دارد. کد دعوت به‌صورت خودکار ساخته می‌شود.</p>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-bold">پیوستن به تیم</h3>
          <label className="field-label mt-3" htmlFor="join-code">کد دعوت</label>
          <input id="join-code" className="input uppercase tracking-wider" value={joinCode} onChange={(event) => setJoinCode(event.target.value)} placeholder="مثلاً: ABCD23" />
          <Button variant="primary" className="mt-3 w-full !min-h-[44px]" onClick={joinTeam}>درخواست پیوستن</Button>
          <p className="mt-3 text-[11px] leading-5 text-muted">در نسخه‌ی محلی، عضویت فقط برای همین مرورگر ثبت می‌شود.</p>
        </Card>
      </div>
      {message ? <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">{message}</p> : null}

      <SectionHead title="تیم‌های شما" description={`${teams.length} تیم · هر عضو می‌تواند در چالش‌ها مشارکت کند.`} />

      {teams.length ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-3">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => setSelectedId(team.id)}
                className={`w-full rounded-2xl border p-4 text-right transition ${selected?.id === team.id ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:border-[#d5cdbe]'}`}
              >
                <p className="text-sm font-bold">{team.name}</p>
                <p className="mt-0.5 text-xs text-muted">کد {team.code} · {team.memberIds.length} عضو</p>
              </button>
            ))}
          </div>
          {selected ? (
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold">{selected.name}</h3>
                <Badge tone="mint">{selected.memberIds.length} از ۴ عضو</Badge>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted">
                <span>کد تیم</span>
                <code className="rounded-lg bg-surface-2 px-2 py-1 font-bold tracking-wider">{selected.code}</code>
              </div>
              <div className="mt-4">
                <p className="text-xs font-bold text-muted">هدف چالش</p>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    className="w-24 rounded-lg border border-line bg-surface-2 px-2 py-1 text-center"
                    type="number"
                    min={1}
                    value={selected.goal}
                    onChange={(event) => updateGoal(Number(event.target.value))}
                  />
                  <span className="text-xs text-muted">آزمون تا پایان هفته</span>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>تمرین‌های ثبت‌شده</span>
                    <span className="font-bold text-ink-soft">{myAttempts} / {selected.goal}</span>
                  </div>
                  <div className="mt-1 progress"><span style={{ width: `${Math.min(100, (myAttempts / selected.goal) * 100)}%` }} /></div>
                </div>
              </div>
              <div className="mt-4 rounded-2xl bg-surface-2 p-4">
                <p className="text-xs font-bold text-muted">چالش پیشنهادی</p>
                <p className="mt-1 text-sm leading-6 text-muted">
                  همین امروز سه آزمون کوتاه از فصل‌های مختلف بسازید و بعد نتایج را در یادداشت تیم ثبت کنید. اگر تمرکز‌تان پایین آمد، از جلسه‌ی ۵ دقیقه‌ای استراحت استفاده کنید.
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="ghost" className="!min-h-[40px]" onClick={leaveTeam}>خروج از تیم</Button>
              </div>
            </Card>
          ) : (
            <Card className="p-5 text-sm text-muted">
              یک تیم را انتخاب کنید تا چالش و اعضا را ببینید.
            </Card>
          )}
        </div>
      ) : (
        <EmptyState emoji="👥" title="هنوز تیمی ساخته نداری">
          اول یک تیم بساز یا با کد دعوت یکی را بپیوست.
        </EmptyState>
      )}

      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-5">
        <p className="text-sm font-bold">درباره‌ی همکاری بین‌المللی</p>
        <p className="mt-1 text-sm leading-6 text-muted">
          اگر هنوز همکار، دانش‌آموز یا معلم خارج از کشور با شما هماهنگ نیست، بخش «چالش بین‌المللی» به‌صورت واقعی نمایش داده نمی‌شود. این محدودیت را پنهان نمی‌کنیم؛ در نسخه‌های بعدی، با اتصال به یک پشتیبان مشترک می‌توان این قابلیت را به‌صورت آزمایشی فعال کرد.
        </p>
      </div>
    </div>
  )
}
