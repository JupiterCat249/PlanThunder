import { useId, useMemo } from 'react'
import type { CurvePoint } from '../lib/domain'

interface CurveProps {
  points: CurvePoint[]
  height?: number
}

export function Curve({ points, height = 148 }: CurveProps) {
  const rawId = useId()
  const gradientId = `curve-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const { line, area, dot } = useMemo(() => {
    const width = 1000
    const barHeight = 320
    const padding = 10
    if (points.length === 0) return { line: '', area: '', dot: { x: 0, y: barHeight } }

    // 只有一个点时复制一份，画成一条水平线而不是看不见的退化路径
    const data = points.length === 1 ? [points[0], points[0]] : points
    const total = data.length
    const values = data.map((point) => point.v)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min

    const xAt = (index: number) => (total === 1 ? width : (index / (total - 1)) * width)
    const yAt = (value: number) =>
      span === 0
        ? barHeight - padding
        : barHeight - padding - ((value - min) / span) * (barHeight - padding * 2)

    const coords = data.map((point, index) => [xAt(index), yAt(point.v)] as const)
    const path = coords
      .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ')
    const first = coords[0]
    const last = coords[coords.length - 1]

    return {
      line: path,
      area: `${path} L${last[0].toFixed(1)},${barHeight} L${first[0].toFixed(1)},${barHeight} Z`,
      dot: { x: last[0], y: last[1] },
    }
  }, [points])

  return (
    <div className="relative w-full" style={{ height }}>
      <svg viewBox="0 0 1000 320" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.26" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-4 ring-accent/15"
        style={{ left: `${(dot.x / 1000) * 100}%`, top: `${(dot.y / 320) * 100}%` }}
      />
    </div>
  )
}
