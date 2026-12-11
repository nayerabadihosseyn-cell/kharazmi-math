import { useMemo } from 'react'
import katex from 'katex'
import 'katex/contrib/mhchem'

function renderLatex(latex: string, display: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
      output: 'htmlAndMathml',
    })
  } catch {
    return `<span class="text-danger">فرمول نامعتبر</span>`
  }
}

export function MathInline({ children }: { children: string }) {
  const parts = useMemo(() => {
    const regex = /\$\$(.+?)\$\$|\$(.+?)\$/gs
    const result: Array<{ text: string; latex?: string; display?: boolean }> = []
    let lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = regex.exec(children)) !== null) {
      if (match.index > lastIndex) result.push({ text: children.slice(lastIndex, match.index) })
      const latex = (match[1] ?? match[2]).trim()
      result.push({ text: '', latex, display: Boolean(match[1]) })
      lastIndex = match.index + match[0].length
    }
    if (lastIndex < children.length) result.push({ text: children.slice(lastIndex) })
    return result
  }, [children])

  return (
    <>
      {parts.map((part, index) =>
        part.latex ? (
          <span
            key={index}
            role="img"
            aria-label={`فرمول ریاضی: ${part.latex}`}
            className={part.display ? 'display-math' : 'inline-math'}
            dangerouslySetInnerHTML={{ __html: renderLatex(part.latex, part.display ?? false) }}
          />
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

export function MathBlock({ latex, className = '' }: { latex: string; className?: string }) {
  return (
    <div className={`my-2 overflow-x-auto ${className}`} role="img" aria-label={`فرمول ریاضی: ${latex}`} dangerouslySetInnerHTML={{ __html: renderLatex(latex, true) }} />
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'accent' | 'mint' | 'danger' }) {
  const variants: Record<string, string> = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    accent: 'btn-accent',
    mint: 'btn-mint',
    danger: 'btn-danger',
  }
  return (
    <button className={`btn ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}

export function Card({
  children,
  className = '',
  as: Tag = 'div',
}: {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'section' | 'article' | 'aside'
}) {
  return <Tag className={`card ${className}`}>{children}</Tag>
}

export function Badge({ children, tone = 'primary' }: { children: React.ReactNode; tone?: 'primary' | 'mint' | 'accent' | 'amber' | 'violet' | 'neutral' }) {
  const tones = {
    primary: 'chip-primary',
    mint: 'chip-mint',
    accent: 'chip-accent',
    amber: 'chip-amber',
    violet: 'chip-violet',
    neutral: '',
  }
  return <span className={`chip ${tones[tone]}`}>{children}</span>
}

export function ProgressBar({ value, tone = 'default', className = '' }: { value: number; tone?: 'default' | 'mint' | 'accent'; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value))
  const background =
    tone === 'mint'
      ? 'linear-gradient(90deg, #0f9d8a, #63d3c0)'
      : tone === 'accent'
        ? 'linear-gradient(90deg, #f0654f, #ffa08c)'
        : undefined
  return (
    <div className={`progress ${className}`} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${clamped}%`, background }} />
    </div>
  )
}

export function Stat({ value, label, hint }: { value: string | number; label: string; hint?: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {hint ? <div className="stat-hint text-xs text-muted mt-1">{hint}</div> : null}
    </div>
  )
}

export function EmptyState({
  emoji = '🧭',
  title,
  children,
  action,
}: {
  emoji?: string
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="empty-state">
      <div className="emoji" aria-hidden="true">{emoji}</div>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  )
}

export function SectionHead({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow ? <div className="eyebrow mb-1">{eyebrow}</div> : null}
        <h2>{title}</h2>
        {description ? <p className="mt-1">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function Modal({ open, title, description, children, onClose }: { open: boolean; title: string; description?: string; children: React.ReactNode; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="dialog" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3>{title}</h3>
            {description ? <p className="mt-1">{description}</p> : null}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="بستن">
            ✕
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: Array<{ id: string; label: string }>; active: string; onChange: (id: string) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto pb-1" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-3.5 py-2 rounded-lg text-sm font-semibold border ${
            active === tab.id ? 'bg-primary-soft text-primary border-primary/20' : 'bg-transparent text-muted border-transparent hover:bg-surface'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function ProgressRing({ value, size = 150, label }: { value: number; size?: number; label?: string }) {
  const radius = (size - 18) / 2
  const circumference = 2 * Math.PI * radius
  const stroke = Math.max(0, Math.min(100, value)) / 100
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eae5da" strokeWidth="12" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="url(#ringGradient)" strokeWidth="12" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - stroke)} />
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3d4cc4" />
            <stop offset="100%" stopColor="#0f9d8a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="center">
        <strong>{Math.round(value)}%</strong>
        {label ? <div className="text-xs text-muted mt-1">{label}</div> : null}
      </div>
    </div>
  )
}

export function Sparkline({ values, height = 64 }: { values: number[]; height?: number }) {
  if (!values.length) return null
  const width = 320
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = Math.max(max - min, 1)
  const points = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * (width - 16) + 8
    const y = height - 8 - ((value - min) / range) * (height - 16)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const area = `${points[0].split(',')[0]},${height - 4} ${points.join(' ')} ${points[points.length - 1].split(',')[0]},${height - 4}`
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="نمودار پیشرفت">
      <polygon points={area} fill="rgba(61,76,196,.08)" />
      <polyline points={points.join(' ')} fill="none" stroke="#3d4cc4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
