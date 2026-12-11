import { useCallback, useEffect, useRef, useState } from 'react'
import { Button, Card, SectionHead } from '../components/UI'

const VIEW = { xMin: -12, xMax: 12, yMin: -8, yMax: 8 }
const W = 1000
const H = 700
const PAD = { left: 70, right: 70, top: 55, bottom: 60 }

type Point = { id: string; label: string; x: number; y: number }
type Shape =
  | { id: string; kind: 'line' | 'segment'; a: string; b: string }
  | { id: string; kind: 'circle'; center: string; r: number }
  | { id: string; kind: 'polygon'; pts: string[] }

interface Snapshot {
  points: Point[]
  shapes: Shape[]
}

const INITIAL_POINTS: Point[] = [
  { id: 'p1', label: 'A', x: -6, y: 0 },
  { id: 'p2', label: 'B', x: 6, y: 0 },
  { id: 'p3', label: 'C', x: 0, y: 4 },
]

function toScreenX(x: number) {
  return PAD.left + ((x - VIEW.xMin) / (VIEW.xMax - VIEW.xMin)) * (W - PAD.left - PAD.right)
}
function toScreenY(y: number) {
  return H - PAD.bottom - ((y - VIEW.yMin) / (VIEW.yMax - VIEW.yMin)) * (H - PAD.top - PAD.bottom)
}
function toWorld(clientX: number, clientY: number, rect: DOMRect) {
  const sx = ((clientX - rect.left) / rect.width) * W
  const sy = ((clientY - rect.top) / rect.height) * H
  const x = VIEW.xMin + ((sx - PAD.left) / (W - PAD.left - PAD.right)) * (VIEW.xMax - VIEW.xMin)
  const y = VIEW.yMin + ((H - PAD.bottom - sy) / (H - PAD.top - PAD.bottom)) * (VIEW.yMax - VIEW.yMin)
  return { x, y }
}
function snap(value: number) {
  return Math.round(value * 2) / 2
}
function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
function nextLabel(points: Point[]): string {
  const used = new Set(points.map((point) => point.label))
  for (let code = 65; code <= 90; code += 1) {
    const letter = String.fromCharCode(code)
    if (!used.has(letter)) return letter
  }
  return `P${points.length + 1}`
}
function findPoint(points: Point[], id: string): Point | undefined {
  return points.find((point) => point.id === id)
}
function labelOf(points: Point[], id: string): string {
  return findPoint(points, id)?.label ?? '?'
}
function lineEndpoints(a: Point, b: Point): [Point, Point] {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length
  return [
    { ...a, x: a.x - ux * 40, y: a.y - uy * 40 },
    { ...b, x: b.x + ux * 40, y: b.y + uy * 40 },
  ]
}

function polygonArea(points: Point[]): number {
  let sum = 0
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]
    const next = points[(index + 1) % points.length]
    sum += current.x * next.y - next.x * current.y
  }
  return Math.abs(sum) / 2
}

export function Lab() {
  const [points, setPoints] = useState<Point[]>(INITIAL_POINTS)
  const [shapes, setShapes] = useState<Shape[]>([])
  const [tool, setTool] = useState<'select' | 'point' | 'line' | 'segment' | 'circle'>('select')
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<string | null>(null)
  const [selectedShape, setSelectedShape] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [past, setPast] = useState<Snapshot[]>([])
  const [future, setFuture] = useState<Snapshot[]>([])
  const [command, setCommand] = useState('')
  const [commandMessage, setCommandMessage] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  const commit = useCallback((nextPoints: Point[], nextShapes: Shape[]) => {
    setPast((previous) => [...previous.slice(-30), { points, shapes }])
    setFuture([])
    setPoints(nextPoints)
    setShapes(nextShapes)
  }, [points, shapes])

  const addPoint = (point: Point) => {
    setPast((previous) => [...previous.slice(-30), { points, shapes }])
    setFuture([])
    setPoints((previous) => [...previous, point])
    setSelectedPoint(point.id)
    setSelectedShape(null)
  }

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    const raw = toWorld(event.clientX, event.clientY, rect)
    const world = { x: snapEnabled ? snap(raw.x) : Math.round(raw.x * 100) / 100, y: snapEnabled ? snap(raw.y) : Math.round(raw.y * 100) / 100 }

    if (tool === 'select') {
      const hit = [...points].reverse().find((point) => Math.hypot(point.x - world.x, point.y - world.y) < 0.45)
      if (hit) {
        setPast((previous) => [...previous.slice(-30), { points, shapes }])
        setFuture([])
        setSelectedPoint(hit.id)
        setSelectedShape(null)
        setDragId(hit.id)
      } else {
        setSelectedPoint(null)
        setSelectedShape(null)
      }
      return
    }

    if (tool === 'point') {
      if (points.some((point) => Math.hypot(point.x - world.x, point.y - world.y) < 0.05)) return
      addPoint({ id: `p-${Date.now().toString(36)}`, label: nextLabel(points), x: world.x, y: world.y })
      return
    }

    if (tool === 'line' || tool === 'segment') {
      if (!pending) {
        setPending({ x: world.x, y: world.y })
        return
      }
      const firstPoint = points.find((point) => Math.hypot(point.x - pending.x, point.y - pending.y) < 0.05)
      const secondPoint = points.find((point) => Math.hypot(point.x - world.x, point.y - world.y) < 0.05)
      if (firstPoint && secondPoint && firstPoint.id === secondPoint.id) {
        setPending(null)
        return
      }
      const created: Point[] = []
      const first = firstPoint ?? { id: `p-${Date.now().toString(36)}-a`, label: nextLabel(points), x: pending.x, y: pending.y }
      const second = secondPoint ?? { id: `p-${Date.now().toString(36)}-b`, label: nextLabel(firstPoint ? points : [...points, first]), x: world.x, y: world.y }
      if (!firstPoint) created.push(first)
      if (!secondPoint && second.id !== first.id) created.push(second)
      const nextPoints = [...points, ...created]
      const id = `s-${Date.now().toString(36)}`
      commit(nextPoints, [...shapes, { id, kind: tool, a: first.id, b: second.id }])
      setPending(null)
      setSelectedShape(id)
      return
    }

    if (tool === 'circle') {
      if (!pending) {
        setPending({ x: world.x, y: world.y })
        return
      }
      const center = points.find((point) => Math.hypot(point.x - pending.x, point.y - pending.y) < 0.05)
      const radius = Math.hypot(center ? center.x - world.x : pending.x - world.x, center ? center.y - world.y : pending.y - world.y)
      if (radius < 0.1) return
      let nextPoints = points
      let centerPoint = center
      if (!centerPoint) {
        centerPoint = { id: `p-${Date.now().toString(36)}`, label: nextLabel(points), x: pending.x, y: pending.y }
        nextPoints = [...points, centerPoint]
      }
      const id = `s-${Date.now().toString(36)}`
      commit(nextPoints, [...shapes, { id, kind: 'circle', center: centerPoint.id, r: Math.round(radius * 100) / 100 }])
      setPending(null)
      setSelectedShape(id)
    }
  }

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const raw = toWorld(event.clientX, event.clientY, rect)
    const world = { x: snapEnabled ? snap(raw.x) : raw.x, y: snapEnabled ? snap(raw.y) : raw.y }
    setPoints((previous) => previous.map((point) => (point.id === dragId ? { ...point, x: world.x, y: world.y } : point)))
  }

  const handlePointerUp = () => setDragId(null)

  const deleteSelection = () => {
    if (!selectedPoint && !selectedShape) return
    if (selectedPoint) {
      const nextPoints = points.filter((point) => point.id !== selectedPoint)
      const nextShapes = shapes.filter((shape) => {
        if (shape.kind === 'line' || shape.kind === 'segment') return shape.a !== selectedPoint && shape.b !== selectedPoint
        if (shape.kind === 'circle') return shape.center !== selectedPoint
        if (shape.kind !== 'polygon') return true
        return !shape.pts.includes(selectedPoint)
      })
      commit(nextPoints, nextShapes)
      setSelectedPoint(null)
    } else {
      commit(points, shapes.filter((shape) => shape.id !== selectedShape))
      setSelectedShape(null)
    }
  }

  const undo = () => {
    if (!past.length) return
    const previous = past[past.length - 1]
    setFuture((list) => [...list, { points, shapes }])
    setPoints(previous.points)
    setShapes(previous.shapes)
    setPast((list) => list.slice(0, -1))
  }

  const redo = () => {
    if (!future.length) return
    const next = future[future.length - 1]
    setPast((list) => [...list, { points, shapes }])
    setPoints(next.points)
    setShapes(next.shapes)
    setFuture((list) => list.slice(0, -1))
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (selectedPoint || selectedShape) {
          event.preventDefault()
          deleteSelection()
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      }
      if (event.key === 'Escape') {
        setPending(null)
        setSelectedPoint(null)
        setSelectedShape(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedPoint, selectedShape, points, shapes, past, future])

  const runCommand = () => {
    const trimmed = command.trim()
    if (!trimmed) return
    const lines = trimmed.split(/\n|؛/).map((line) => line.trim()).filter(Boolean)
    let workingPoints = [...points]
    let workingShapes = [...shapes]
    const errors: string[] = []
    for (const line of lines) {
      const pointMatch = line.match(/^([A-Za-z])\s*\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)$/)
      if (pointMatch) {
        const label = pointMatch[1].toUpperCase()
        const existing = workingPoints.find((point) => point.label === label)
        if (existing) {
          workingPoints = workingPoints.map((point) => (point.label === label ? { ...point, x: Number(pointMatch[2]), y: Number(pointMatch[3]) } : point))
        } else {
          workingPoints = [...workingPoints, { id: `p-${Date.now().toString(36)}-${workingPoints.length}`, label, x: Number(pointMatch[2]), y: Number(pointMatch[3]) }]
        }
        continue
      }
      const lineMatch = line.match(/^(خط|پاره)\s+([A-Za-z])([A-Za-z])$/)
      if (lineMatch) {
        const [aLabel, bLabel] = [lineMatch[2].toUpperCase(), lineMatch[3].toUpperCase()]
        const a = workingPoints.find((point) => point.label === aLabel)
        const b = workingPoints.find((point) => point.label === bLabel)
        if (!a || !b) {
          errors.push(`برای «${line}» به دو نقطه با برچسب ${aLabel} و ${bLabel} نیاز داریم.`)
          continue
        }
        if (a.id === b.id) {
          errors.push('دو نقطه باید متفاوت باشند.')
          continue
        }
        workingShapes = [...workingShapes, { id: `s-${Date.now().toString(36)}-${workingShapes.length}`, kind: lineMatch[1] === 'خط' ? 'line' : 'segment', a: a.id, b: b.id }]
        continue
      }
      const circleMatch = line.match(/^دایره\s+([A-Za-z])\s+شعاع\s+(\d+(?:\.\d+)?)$/)
      if (circleMatch) {
        const center = workingPoints.find((point) => point.label === circleMatch[1].toUpperCase())
        if (!center) {
          errors.push(`برای دایره به نقطه‌ی مرکز با برچسب ${circleMatch[1].toUpperCase()} نیاز داریم.`)
          continue
        }
        workingShapes = [...workingShapes, { id: `s-${Date.now().toString(36)}-${workingShapes.length}`, kind: 'circle', center: center.id, r: Number(circleMatch[2]) }]
        continue
      }
      const triangleMatch = line.match(/^مثلث\s+([A-Za-z])\s*([A-Za-z])\s*([A-Za-z])$/)
      if (triangleMatch) {
        const labels = [triangleMatch[1], triangleMatch[2], triangleMatch[3]].map((letter) => letter.toUpperCase())
        const found = labels.map((label) => workingPoints.find((point) => point.label === label))
        if (found.some((point) => !point)) {
          errors.push('برای مثلث به سه نقطه با برچسب متفاوت نیاز داریم.')
          continue
        }
        const ids = (found as Point[]).map((point) => point.id)
        if (new Set(ids).size !== 3) {
          errors.push('سه نقطه‌ی مثلث باید متمایز باشند.')
          continue
        }
        workingShapes = [...workingShapes, { id: `s-${Date.now().toString(36)}-${workingShapes.length}`, kind: 'polygon', pts: ids }]
        continue
      }
      errors.push(`دستور «${line}» را نمی‌شناسم.`)
    }
    if (!errors.length) {
      commit(workingPoints, workingShapes)
      setCommandMessage('دستور با موفقیت اجرا شد.')
    } else {
      setCommandMessage(errors.join(' '))
    }
  }

  const selectedShapeData = shapes.find((shape) => shape.id === selectedShape)

  return (
    <div>
      <SectionHead
        eyebrow="آزمایشگاه"
        title="رسم و اندازه‌گیری با دست"
        description="نقطه‌ها را روی شبکه بکش، خط و دایره بساز و طول یا شعاع را همان لحظه ببین. همه‌ی محاسبات در مرورگر و با فرمان‌های امن انجام می‌شود."
      />

      <div className="lab-layout">
        <div className="canvas-card">
          <div className="relative">
            <svg
              ref={svgRef}
              id="geometry-canvas"
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              aria-label="بوم رسم هندسی"
              role="img"
            >
              <defs>
                <pattern id="smallGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                  <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#ece7dd" strokeWidth="1" />
                </pattern>
                <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
                  <rect width="80" height="80" fill="url(#smallGrid)" />
                  <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#e2dbcf" strokeWidth="1.2" />
                </pattern>
              </defs>
              <rect width={W} height={H} fill="#fdfcf9" />
              <rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} fill="url(#grid)" />
              {/* محور‌ها */}
              <line x1={PAD.left} y1={toScreenY(0)} x2={W - PAD.right} y2={toScreenY(0)} stroke="#b9b2a5" strokeWidth="1.6" />
              <line x1={toScreenX(0)} y1={H - PAD.bottom} x2={toScreenX(0)} y2={PAD.top} stroke="#b9b2a5" strokeWidth="1.6" />
              <text x={W - PAD.right + 8} y={toScreenY(0) + 4} fontSize="14" fill="#8b8579">x</text>
              <text x={toScreenX(0) + 8} y={PAD.top - 12} fontSize="14" fill="#8b8579">y</text>
              {/* برچسب‌های محور */}
              {[-10, -5, 5, 10].map((value) => (
                <text key={`x-${value}`} x={toScreenX(value)} y={toScreenY(0) + 22} textAnchor="middle" fontSize="12" fill="#a39c8e">
                  {value}
                </text>
              ))}
              {[-6, 6].map((value) => (
                <text key={`y-${value}`} x={toScreenX(0) - 12} y={toScreenY(value) + 4} textAnchor="end" fontSize="12" fill="#a39c8e">
                  {value}
                </text>
              ))}

              {shapes.map((shape) => {
                if (shape.kind === 'line' || shape.kind === 'segment') {
                  const a = findPoint(points, shape.a)
                  const b = findPoint(points, shape.b)
                  if (!a || !b) return null
                  const [start, end] = shape.kind === 'line' ? lineEndpoints(a, b) : [a, b]
                  const selected = shape.id === selectedShape
                  return (
                    <g key={shape.id}>
                      <line
                        x1={toScreenX(start.x)}
                        y1={toScreenY(start.y)}
                        x2={toScreenX(end.x)}
                        y2={toScreenY(end.y)}
                        stroke={selected ? '#3d4cc4' : '#39374d'}
                        strokeWidth={selected ? 4 : 2.4}
                        strokeLinecap="round"
                        strokeDasharray={shape.kind === 'line' ? '10 6' : undefined}
                      />
                      {shape.kind === 'segment' ? (
                        <g>
                          <rect x={toScreenX((a.x + b.x) / 2) - 34} y={toScreenY((a.y + b.y) / 2) - 12} width="68" height="24" rx="12" fill="#ffffff" opacity="0.92" />
                          <text x={toScreenX((a.x + b.x) / 2)} y={toScreenY((a.y + b.y) / 2) + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="#4d4a5e">
                            {distance(a, b).toFixed(1)}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  )
                }
                if (shape.kind === 'circle') {
                  const center = findPoint(points, shape.center)
                  if (!center) return null
                  const selected = shape.id === selectedShape
                  return (
                    <g key={shape.id}>
                      <circle cx={toScreenX(center.x)} cy={toScreenY(center.y)} r={shape.r * ((W - PAD.left - PAD.right) / (VIEW.xMax - VIEW.xMin))} fill={selected ? 'rgba(61,76,196,.08)' : 'none'} stroke={selected ? '#3d4cc4' : '#39374d'} strokeWidth={selected ? 3.4 : 2.2} />
                      <g>
                        <rect x={toScreenX(center.x) + 22} y={toScreenY(center.y) - 12} width="66" height="24" rx="12" fill="#ffffff" opacity="0.92" />
                        <text x={toScreenX(center.x) + 55} y={toScreenY(center.y) + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="#4d4a5e">
                          r={shape.r}
                        </text>
                      </g>
                    </g>
                  )
                }
                if (shape.kind === 'polygon') {
                  const polygonPoints = shape.pts.map((id) => findPoint(points, id)).filter((point): point is Point => Boolean(point))
                  if (polygonPoints.length < 3) return null
                  const selected = shape.id === selectedShape
                  const path = polygonPoints.map((point) => `${toScreenX(point.x)},${toScreenY(point.y)}`).join(' ')
                  return (
                    <g key={shape.id}>
                      <polygon points={path} fill={selected ? 'rgba(61,76,196,.08)' : 'rgba(15,157,138,.06)'} stroke={selected ? '#3d4cc4' : '#0f9d8a'} strokeWidth={selected ? 3 : 2.2} />
                      {polygonPoints.length === 3 ? (
                        <g>
                          <rect x={toScreenX(polygonPoints[0].x) + 12} y={toScreenY(polygonPoints[0].y) - 34} width="86" height="22" rx="11" fill="#ffffff" opacity="0.92" />
                          <text x={toScreenX(polygonPoints[0].x) + 55} y={toScreenY(polygonPoints[0].y) - 19} textAnchor="middle" fontSize="11" fill="#0a6f63">
                            مساحت ≈ {polygonArea(polygonPoints).toFixed(1)}
                          </text>
                        </g>
                      ) : null}
                    </g>
                  )
                }
                return null
              })}

              {points.map((point) => {
                const selected = point.id === selectedPoint
                return (
                  <g key={point.id}>
                    {selected ? (
                      <circle cx={toScreenX(point.x)} cy={toScreenY(point.y)} r="15" fill="rgba(61,76,196,.14)" />
                    ) : null}
                    <circle cx={toScreenX(point.x)} cy={toScreenY(point.y)} r="7" fill={selected ? '#3d4cc4' : '#ffffff'} stroke={selected ? '#3d4cc4' : '#39374d'} strokeWidth="2.4" />
                    <text x={toScreenX(point.x) + 13} y={toScreenY(point.y) - 12} fontSize="14" fontWeight="700" fill="#1c1b29">{point.label}</text>
                    <text x={toScreenX(point.x) + 13} y={toScreenY(point.y) + 5} fontSize="10" fill="#9a9386">
                      ({point.x}, {point.y})
                    </text>
                  </g>
                )
              })}

              {pending ? (
                <g>
                  <circle cx={toScreenX(pending.x)} cy={toScreenY(pending.y)} r="6" fill="#f0654f" />
                  <text x={toScreenX(pending.x) + 12} y={toScreenY(pending.y) - 10} fontSize="12" fill="#a5372a">
                    نقطه‌ی اول را انتخاب کن
                  </text>
                </g>
              ) : null}
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
            <div className="flex flex-wrap gap-2">
              <button className={`tool-btn ${tool === 'select' ? 'active' : ''}`} onClick={() => { setTool('select'); setPending(null) }}>
                <span aria-hidden="true">↖</span> انتخاب و جابه‌جایی
              </button>
              <button className={`tool-btn ${tool === 'point' ? 'active' : ''}`} onClick={() => { setTool('point'); setPending(null) }}>
                <span aria-hidden="true">•</span> نقطه
              </button>
              <button className={`tool-btn ${tool === 'line' ? 'active' : ''}`} onClick={() => { setTool('line'); setPending(null) }}>
                <span aria-hidden="true">／</span> خط
              </button>
              <button className={`tool-btn ${tool === 'segment' ? 'active' : ''}`} onClick={() => { setTool('segment'); setPending(null) }}>
                <span aria-hidden="true">—</span> پاره
              </button>
              <button className={`tool-btn ${tool === 'circle' ? 'active' : ''}`} onClick={() => { setTool('circle'); setPending(null) }}>
                <span aria-hidden="true">◯</span> دایره
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className={`tool-btn ${snapEnabled ? 'active' : ''}`} onClick={() => setSnapEnabled((value) => !value)}>
                <span aria-hidden="true">⌗</span> چسباندن به شبکه
              </button>
              <Button variant="ghost" className="!min-h-[38px] !px-3" onClick={undo} disabled={!past.length}>↶</Button>
              <Button variant="ghost" className="!min-h-[38px] !px-3" onClick={redo} disabled={!future.length}>↷</Button>
              <Button variant="ghost" className="!min-h-[38px] !px-3" onClick={() => { setPending(null); commit(INITIAL_POINTS, []) }}>پاک‌سازی</Button>
              <Button variant="primary" className="!min-h-[38px] !px-3" onClick={() => {
                const svg = svgRef.current
                if (!svg) return
                const clone = svg.cloneNode(true) as SVGSVGElement
                const source = new XMLSerializer().serializeToString(clone)
                const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
                const url = URL.createObjectURL(blob)
                const anchor = document.createElement('a')
                anchor.href = url
                anchor.download = 'terashop.svg'
                anchor.click()
                URL.revokeObjectURL(url)
              }}>خروج SVG</Button>
            </div>
          </div>
        </div>

        <aside className="lab-panel space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-bold">راهنمای رسم</h3>
            <ol className="mt-3 space-y-2 text-xs leading-6 text-muted">
              <li>ابزار «نقطه» را انتخاب کن و روی شبکه بزن.</li>
              <li>برای خط یا پاره، اول نقطه‌ی اول و بعد نقطه‌ی دوم را بزن.</li>
              <li>برای دایره، ابتدا مرکز و سپس یک نقطه روی دور دایره را بزن.</li>
              <li>با ابزار «انتخاب» نقطه را بکش و اندازه‌ها را ببین.</li>
            </ol>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold">دستورهای متنی ساده</h3>
            <p className="mt-1 text-xs leading-6 text-muted">
              می‌توانی با نوشتن دستور، نمونه‌ها را سریع بسازی. این پردازش قاعده‌محور است و از ارزیابی کد اجرا نمی‌شود.
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              <code className="block rounded-lg bg-surface-2 px-2 py-1.5 text-right">A(0,0) و B(6,0)</code>
              <code className="block rounded-lg bg-surface-2 px-2 py-1.5 text-right">پاره AB</code>
              <code className="block rounded-lg bg-surface-2 px-2 py-1.5 text-right">دایره A شعاع 3</code>
              <code className="block rounded-lg bg-surface-2 px-2 py-1.5 text-right">مثلث A B C</code>
            </div>
          </Card>

          <Card className="p-5">
            <label className="field-label block" htmlFor="lab-command">دستور متنی</label>
            <textarea
              id="lab-command"
              className="mt-2 w-full rounded-xl border border-line bg-surface-2 p-3 text-sm leading-6"
              rows={3}
              placeholder="مثلاً: A(0,0)؛ B(6,0)؛ C(3,4)؛ مثلث A B C"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" className="!min-h-[40px]" onClick={runCommand}>اجرا</Button>
              <Button variant="ghost" className="!min-h-[40px]" onClick={() => { setCommand('A(0,0); B(6,0); C(3,4); پاره AB; مثلث A B C'); setCommandMessage(null) }}>
                نمونه
              </Button>
            </div>
            {commandMessage ? <p className="mt-2 text-xs leading-5 text-muted">{commandMessage}</p> : null}
          </Card>

          {selectedShapeData ? (
            <Card className="p-5">
              <p className="text-xs font-bold text-muted uppercase tracking-wider">انتخاب‌شده</p>
              <p className="mt-1 text-sm font-semibold">
                {selectedShapeData.kind === 'line'
                  ? `خط ${labelOf(points, selectedShapeData.a)}${labelOf(points, selectedShapeData.b)}`
                  : selectedShapeData.kind === 'segment'
                    ? `پاره‌ی ${labelOf(points, selectedShapeData.a)}${labelOf(points, selectedShapeData.b)}`
                    : selectedShapeData.kind === 'circle'
                      ? `دایره با مرکز ${labelOf(points, selectedShapeData.center)}`
                      : 'چندضلعی'}
              </p>
              {selectedShapeData.kind === 'segment' ? (
                <p className="mt-2 text-sm text-muted">
                  طول ≈ {distance(findPoint(points, selectedShapeData.a)!, findPoint(points, selectedShapeData.b)!).toFixed(1)} واحد
                </p>
              ) : null}
              {selectedShapeData.kind === 'circle' ? (
                <p className="mt-2 text-sm text-muted">شعاع {selectedShapeData.r} واحد · قطر {selectedShapeData.r * 2} واحد</p>
              ) : null}
              <Button variant="danger" className="mt-3 w-full !min-h-[40px]">حذف</Button>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
