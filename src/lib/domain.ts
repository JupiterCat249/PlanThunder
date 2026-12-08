import type { LogEntry, Task } from '../types'

export const DAY_MS = 86_400_000

export function round2(value: number): number {
  return Math.round(value * 100) / 100
}

export function uid(): string {
  const source = globalThis.crypto as Crypto | undefined
  if (source && typeof source.randomUUID === 'function') return source.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function pointsFor(task: Task, amount: number): number {
  return round2(task.pointsPerUnit * amount)
}

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

export interface CurvePoint {
  t: number
  v: number
}

/**
 * 累积曲线：按天累加，结果单调不减。
 * days 为 null 时从第一笔记录开始算。
 */
export function buildSeries(logs: LogEntry[], days: number | null): CurvePoint[] {
  const today = startOfDay(Date.now())
  let start: number
  if (days !== null) start = today - (days - 1) * DAY_MS
  else if (logs.length > 0) start = startOfDay(logs[0].at)
  else start = today - 6 * DAY_MS

  if (start > today) start = today
  const count = Math.max(1, Math.round((today - start) / DAY_MS) + 1)
  const buckets = new Array<number>(count).fill(0)

  // 窗口之前的点数作为起点，保证「全部累计」在任意窗口下都连续
  let running = 0
  for (const log of logs) {
    if (log.at < start) {
      running += log.points
      continue
    }
    const index = Math.round((startOfDay(log.at) - start) / DAY_MS)
    if (index >= 0 && index < count) buckets[index] += log.points
  }

  const points: CurvePoint[] = []
  for (let i = 0; i < count; i += 1) {
    running += buckets[i]
    points.push({ t: start + i * DAY_MS, v: round2(running) })
  }
  return points
}

export function sumPoints(logs: LogEntry[], since = 0): number {
  let total = 0
  for (const log of logs) if (log.at >= since) total += log.points
  return round2(total)
}

export function countLogs(logs: LogEntry[], since = 0): number {
  let total = 0
  for (const log of logs) if (log.at >= since) total += 1
  return total
}

export function activeDays(logs: LogEntry[], since = 0): number {
  const days = new Set<number>()
  for (const log of logs) if (log.at >= since) days.add(startOfDay(log.at))
  return days.size
}

export interface TaskStat {
  task: Task
  points: number
  count: number
  lastAt: number | null
  share: number
}

export function taskStats(tasks: Task[], logs: LogEntry[], since: number): TaskStat[] {
  const points = new Map<string, number>()
  const counts = new Map<string, number>()
  const last = new Map<string, number>()

  for (const log of logs) {
    const previous = last.get(log.taskId)
    if (previous === undefined || log.at > previous) last.set(log.taskId, log.at)
    if (log.at < since) continue
    points.set(log.taskId, (points.get(log.taskId) ?? 0) + log.points)
    counts.set(log.taskId, (counts.get(log.taskId) ?? 0) + 1)
  }

  let total = 0
  for (const value of points.values()) total += value

  return tasks.map((task) => {
    const value = points.get(task.id) ?? 0
    return {
      task,
      points: round2(value),
      count: counts.get(task.id) ?? 0,
      lastAt: last.get(task.id) ?? null,
      share: total > 0 ? value / total : 0,
    }
  })
}

export function todayStart(): number {
  return startOfDay(Date.now())
}
