import { DAY_MS, startOfDay } from './domain'

export function fmtPoints(value: number): string {
  if (!Number.isFinite(value)) return '0'
  const rounded = Math.round(value * 10) / 10
  if (Number.isInteger(rounded)) return rounded.toLocaleString('zh-CN')
  return rounded.toLocaleString('zh-CN', { maximumFractionDigits: 1 })
}

export function relTime(timestamp: number, now = Date.now()): string {
  const diff = now - timestamp
  if (diff < 60_000) return '刚刚'
  const dayDiff = Math.round((startOfDay(now) - startOfDay(timestamp)) / DAY_MS)
  if (dayDiff === 0) {
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`
    return `${Math.floor(diff / 3_600_000)} 小时前`
  }
  if (dayDiff === 1) return '昨天'
  if (dayDiff < 7) return `${dayDiff} 天前`
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(
    timestamp,
  )
}

export function fmtClock(milliseconds: number): string {
  const total = Math.max(0, Math.floor(milliseconds / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export function fmtDate(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).format(timestamp)
}

export function fmtShortDate(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(
    timestamp,
  )
}
