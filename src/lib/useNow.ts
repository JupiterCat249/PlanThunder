import { useEffect, useState } from 'react'

/** 每秒刷新的时钟，用于计时显示。active 为 false 时暂停刷新。 */
export function useNow(active: boolean, interval = 1000): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), interval)
    return () => window.clearInterval(timer)
  }, [active, interval])

  return now
}
