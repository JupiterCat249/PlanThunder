import type { Task } from '../types'
import { fmtClock } from '../lib/format'
import { useNow } from '../lib/useNow'

interface SessionBannerProps {
  task: Task
  startedAt: number
  onOpen: () => void
  onStop: () => void
}

export function SessionBanner({ task, startedAt, onOpen, onStop }: SessionBannerProps) {
  const now = useNow(true)

  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl border border-accent/25 bg-accent-weak px-4 py-3">
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[13px] font-medium">{task.name} · 计时中</span>
        <span className="num block text-[12px] text-soft">
          {fmtClock(now - startedAt)}
        </span>
      </button>
      <button
        type="button"
        onClick={onStop}
        className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-[12px] font-medium text-white"
      >
        收工
      </button>
    </div>
  )
}
