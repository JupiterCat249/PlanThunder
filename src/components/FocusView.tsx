import type { Task } from '../types'
import { fmtClock } from '../lib/format'
import { useNow } from '../lib/useNow'

interface FocusViewProps {
  task: Task
  startedAt: number
  onFinish: (elapsedMs: number) => void
  onMinimize: () => void
  onDiscard: () => void
}

export function FocusView({
  task,
  startedAt,
  onFinish,
  onMinimize,
  onDiscard,
}: FocusViewProps) {
  const now = useNow(true)
  const elapsed = Math.max(0, now - startedAt)

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-ink text-canvas">
      <div className="flex items-center justify-between px-5 pt-5">
        <span className="text-[11px] tracking-[0.2em] text-canvas/40">专注中</span>
        <button
          type="button"
          onClick={onMinimize}
          className="rounded-full px-3 py-1.5 text-[12px] text-canvas/55 transition hover:bg-white/10"
        >
          收起
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex items-center gap-2 text-[15px] text-canvas/70">
          <span className="h-2 w-2 rounded-full" style={{ background: task.color }} />
          {task.name}
        </div>
        <div className="num mt-7 text-[64px] font-light leading-none tracking-tight">
          {fmtClock(elapsed)}
        </div>
        <p className="mt-6 max-w-[15rem] text-center text-[12px] leading-relaxed text-canvas/35">
          切后台、锁屏、走神都不会中断记录。这里只是陪你把这段时间坐下来。
        </p>
      </div>

      <div className="px-6 pb-10">
        <button
          type="button"
          onClick={() => onFinish(elapsed)}
          className="w-full rounded-2xl bg-accent py-4 text-[16px] font-semibold text-white transition active:scale-[0.99]"
        >
          收工
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="mt-3 w-full py-3 text-[13px] text-canvas/35 transition hover:text-canvas/70"
        >
          结束并不记录
        </button>
      </div>
    </div>
  )
}
