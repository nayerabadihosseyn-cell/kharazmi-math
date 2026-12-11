import { useMemo, useState } from 'react'
import { Card, MathBlock, SectionHead, Tabs } from '../components/UI'

function simplifyRadical(value: number) {
  if (!Number.isFinite(value) || value <= 0) return null
  const root = Math.floor(Math.sqrt(value))
  for (let factor = root; factor >= 2; factor -= 1) {
    const square = factor * factor
    if (value % square === 0) {
      return { outside: factor, inside: value / square, perfect: false }
    }
  }
  const perfectRoot = Math.round(Math.sqrt(value))
  if (perfectRoot * perfectRoot === value) return { outside: perfectRoot, inside: 1, perfect: true }
  return { outside: 1, inside: value, perfect: false }
}

export function Calculators() {
  const [tab, setTab] = useState('circle')

  return (
    <div>
      <SectionHead
        eyebrow="محاسبه"
        title="محاسبه‌گرهای ریاضی"
        description="محاسبه‌گرها فقط نتیجه را نمی‌دهند؛ مراحل و مفهوم را هم نشان می‌دهند. برای تمرین، خودت ابتدا محاسبه کن و بعد مقایسه کن."
      />
      <Tabs tabs={[{ id: 'circle', label: 'دایره' }, { id: 'radical', label: 'ریشه دوم' }, { id: 'quadratic', label: 'درجه دوم' }, { id: 'pythagoras', label: 'پیشانی' }]} active={tab} onChange={setTab} />

      {tab === 'circle' ? <CircleCalculator /> : null}
      {tab === 'radical' ? <RadicalCalculator /> : null}
      {tab === 'quadratic' ? <QuadraticCalculator /> : null}
      {tab === 'pythagoras' ? <PythagorasCalculator /> : null}
    </div>
  )
}

function CircleCalculator() {
  const [radius, setRadius] = useState('7')
  const value = Number(radius.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))))
  const valid = Number.isFinite(value) && value > 0
  return (
    <Card className="mt-5 p-6 sm:p-8">
      <label className="field-label" htmlFor="circle-radius">نصف‌قطر دایره</label>
      <input id="circle-radius" className="input mt-2 max-w-xs" inputMode="decimal" value={radius} onChange={(event) => setRadius(event.target.value)} />
      {valid ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-surface-2 p-4">
            <p className="text-xs font-bold text-muted">محیط</p>
            <MathBlock latex={`C = 2\\pi r = 2\\pi \\cdot ${value}`} />
            <p className="mt-2 text-sm text-muted">نزدیکاً {Number((2 * Math.PI * value).toFixed(2))} واحد</p>
          </div>
          <div className="rounded-2xl bg-surface-2 p-4">
            <p className="text-xs font-bold text-muted">مساحت</p>
            <MathBlock latex={`S = \\pi r^2 = \\pi \\cdot ${value}^2`} />
            <p className="mt-2 text-sm text-muted">نزدیکاً {Number((Math.PI * value * value).toFixed(2))} واحد مربع</p>
          </div>
          <div className="rounded-2xl bg-surface-2 p-4">
            <p className="text-xs font-bold text-muted">قطر</p>
            <MathBlock latex={`d = 2r = ${value * 2}`} />
            <p className="mt-2 text-sm text-muted">یک خط از یک طرف دایره تا طرف مخالف.</p>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-accent">برای محاسبه، نصف‌قطر باید یک عدد مثبت باشد.</p>
      )}
      <p className="mt-5 text-xs leading-6 text-muted">فرمول‌ها برای دایره‌ی کامل هستند. اگر محیط دایره داده شود، از C = 2πr برای یافتن r استفاده کن.</p>
    </Card>
  )
}

function RadicalCalculator() {
  const [input, setInput] = useState('50')
  const value = Number(input.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))))
  const result = useMemo(() => (Number.isFinite(value) && value > 0 ? simplifyRadical(value) : null), [value])

  return (
    <Card className="mt-5 p-6 sm:p-8">
      <label className="field-label" htmlFor="radical-input">عدد تحت ریشه</label>
      <input id="radical-input" className="input mt-2 max-w-xs" inputMode="numeric" value={input} onChange={(event) => setInput(event.target.value)} />
      {result ? (
        <>
          {(result.perfect || result.inside === 1) ? (
            <div className="mt-6 rounded-2xl bg-mint-soft p-5">
              <p className="text-sm">این عدد یک مربع کامل است.</p>
              <MathBlock latex={`\\sqrt{${value}} = ${result.outside}`} />
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl bg-surface-2 p-5">
                <p className="text-xs font-bold text-muted uppercase tracking-wider">گام ۱ · پیدا کردن بزرگ‌ترین مربع کامل</p>
                <MathBlock latex={`${value} = ${result.outside}^2 \\cdot ${result.inside}`} />
              </div>
              <div className="rounded-2xl bg-surface-2 p-5">
                <p className="text-xs font-bold text-muted uppercase tracking-wider">گام ۲ · خارج کردن ریشه</p>
                <MathBlock latex={`\\sqrt{${value}} = \\sqrt{${result.outside}^2 \\cdot ${result.inside}} = ${result.outside}\\sqrt{${result.inside}}`} />
              </div>
              <p className="text-xs leading-6 text-muted">عدد {result.inside} حاوی مربع کامل نیست، بنابراین قند به این شکل ساده است.</p>
            </div>
          )}
        </>
      ) : (
        <p className="mt-3 text-sm text-accent">یک عدد صحیح مثبت وارد کن.</p>
      )}
      <p className="mt-5 text-xs leading-6 text-muted">این محاسبه‌گر فقط برای ریشه‌ی دوم و اعداد صحیح است. برای قندهای چندجذری، ابتدا شاخص را جدا کن.</p>
    </Card>
  )
}

function QuadraticCalculator() {
  const [a, setA] = useState('1')
  const [b, setB] = useState('-5')
  const [c, setC] = useState('6')
  const values = [a, b, c].map((item) => Number(item.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))))
  const [A, B, C] = values
  const valid = Number.isFinite(A) && Number.isFinite(B) && Number.isFinite(C) && A !== 0
  const discriminant = valid ? B * B - 4 * A * C : NaN
  const roots = valid && discriminant >= 0 ? [(-B + Math.sqrt(discriminant)) / (2 * A), (-B - Math.sqrt(discriminant)) / (2 * A)] : []

  return (
    <Card className="mt-5 p-6 sm:p-8">
      <p className="text-sm text-muted">معادله را به شکل $ax^2 + bx + c = 0$ وارد کن.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { label: 'a', value: a, setter: setA },
          { label: 'b', value: b, setter: setB },
          { label: 'c', value: c, setter: setC },
        ].map((field) => (
          <label key={field.label} className="block">
            <span className="field-label">{field.label}</span>
            <input className="input" inputMode="decimal" value={field.value} onChange={(event) => field.setter(event.target.value)} />
          </label>
        ))}
      </div>
      {valid ? (
        <div className="mt-6 space-y-3">
          <div className="rounded-2xl bg-surface-2 p-5">
            <p className="text-xs font-bold text-muted uppercase tracking-wider">گام ۱ · گسسته</p>
            <MathBlock latex={`\\Delta = b^2 - 4ac = (${B})^2 - 4\\cdot ${A}\\cdot ${C} = ${Number.isFinite(discriminant) ? discriminant : 0}`} />
          </div>
          {discriminant > 0 ? (
            <div className="rounded-2xl bg-mint-soft p-5">
              <p className="text-xs font-bold text-mint uppercase tracking-wider">دو ریشه‌ی واقعی</p>
              <MathBlock latex={`x_{1,2} = \\dfrac{-b \\pm \\sqrt{\\Delta}}{2a} = \\dfrac{${-B} \\pm \\sqrt{${discriminant}}}{${2 * A}}`} />
              <p className="mt-2 text-sm text-muted">مقادیر تقریبی: {roots.map((root) => root.toFixed(2)).join(' و ')}</p>
            </div>
          ) : discriminant === 0 ? (
            <div className="rounded-2xl bg-mint-soft p-5">
              <p className="text-xs font-bold text-mint uppercase tracking-wider">یک ریشه‌ی تکراری</p>
              <MathBlock latex={`x = \\dfrac{-b}{2a} = \\dfrac{${-B}}{${2 * A}}`} />
            </div>
          ) : (
            <div className="rounded-2xl bg-accent-soft p-5">
              <p className="text-xs font-bold text-accent uppercase tracking-wider">بدون ریشه‌ی واقعی</p>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                چون گسسته منفی است، معادله در مجموعه‌ی اعداد واقعی راه‌حل ندارد. در سطح پایه سوم، این پایان مسئله است.
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm text-accent">ضریب a نباید صفر باشد و اعداد باید معتبر باشند.</p>
      )}
    </Card>
  )
}

function PythagorasCalculator() {
  const [legA, setLegA] = useState('6')
  const [legB, setLegB] = useState('8')
  const a = Number(legA.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))))
  const b = Number(legB.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))))
  const valid = Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0
  const hypotenuse = valid ? Math.sqrt(a * a + b * b) : NaN

  return (
    <Card className="mt-5 p-6 sm:p-8">
      <p className="text-sm text-muted">دو ضلع عمود مثلث قائم را وارد کن.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">ضلع اول</span>
          <input className="input" inputMode="decimal" value={legA} onChange={(event) => setLegA(event.target.value)} />
        </label>
        <label className="block">
          <span className="field-label">ضلع دوم</span>
          <input className="input" inputMode="decimal" value={legB} onChange={(event) => setLegB(event.target.value)} />
        </label>
      </div>
      {valid ? (
        <div className="mt-6 rounded-2xl bg-surface-2 p-5">
          <p className="text-xs font-bold text-muted uppercase tracking-wider">پرکیض</p>
          <MathBlock latex={`c = \\sqrt{a^2 + b^2} = \\sqrt{${a}^2 + ${b}^2} = \\sqrt{${a * a + b * b}}`} />
          <p className="mt-2 text-sm text-muted">طول پرکیض نزدیکاً {hypotenuse.toFixed(2)} واحد است.</p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-accent">دو ضلع باید عدد مثبت باشند.</p>
      )}
    </Card>
  )
}
