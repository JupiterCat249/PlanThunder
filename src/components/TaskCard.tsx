import type { Task } from '../types'
import { fmtPoints } from '../lib/format'

interface TaskCardProps {
  task: Task
  todayCount: number
  onQuick: () => void
  onMore: () => void
  onStart: () => void
}

export function TaskCard({ task, todayCount, onQuick, onMore, onStart }: TaskCardProps) {
  return (
    <div className="rounded-3xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: task.color }}
            />
            <h3 className="truncate text-[15px] font-medium">{task.name}</h3>
          </div>
          <p className="mt-1 text-[12px] text-mute">
            1 {task.unit} = {fmtPoints(task.pointsPerUnit)} 点
            {todayCount > 0 ? ` · 今天 ${todayCount} 笔` : ''}
          </p>
          <div className="mt-1.5 flex items-center gap-3 text-[12px] text-soft">
            <button type="button" onClick={onMore} className="hover:text-ink">
              记更多
            </button>
            <span className="text-line">|</span>
            <button type="button" onClick={onStart} className="hover:text-ink">
              开工计时
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onQuick}
          className="shrink-0 rounded-2xl bg-accent px-4 py-3 text-center text-white transition active:scale-95"
        >
          <span className="block text-[14px] font-semibold leading-tight">
            +1 {task.unit}
          </span>
          <span className="num block text-[11px] leading-tight opacity-85">
            +{fmtPoints(task.pointsPerUnit)} 点
          </span>
        </button>
      </div>
    </div>
  )
}
