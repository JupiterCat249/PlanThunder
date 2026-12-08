import type { Task } from '../types'
import { useStore } from '../store'
import { fmtPoints } from '../lib/format'
import { Icon } from '../components/icons'

interface TasksProps {
  onCreate: () => void
  onEdit: (task: Task) => void
}

export function Tasks({ onCreate, onEdit }: TasksProps) {
  const { tasks, setArchived } = useStore()
  const active = tasks.filter((task) => !task.archived)
  const archived = tasks.filter((task) => task.archived)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[19px] font-semibold tracking-tight">任务</h1>
        <button
          type="button"
          onClick={onCreate}
          className="flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[12px] font-medium text-canvas transition active:scale-95"
        >
          <Icon name="plus" className="h-3.5 w-3.5" />
          新建
        </button>
      </div>

      <p className="-mt-3 px-1 text-[11px] leading-relaxed text-mute">
        这些是「你可以做的事」，不是「你今天必须做的事」。点数按重要性自己定。
      </p>

      {active.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center">
          <p className="text-[14px] font-medium">还没有任务</p>
          <p className="mt-2 text-[12px] text-mute">新建一个，比如「画画，1 页 3 点」。</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {active.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onEdit(task)}
              className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 text-left transition active:scale-[0.995]"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: task.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium">{task.name}</p>
                <p className="text-[12px] text-mute">
                  1 {task.unit} = {fmtPoints(task.pointsPerUnit)} 点
                </p>
              </div>
              <span className="text-[18px] text-mute">›</span>
            </button>
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <section>
          <h2 className="mb-2 px-1 text-[13px] font-medium text-soft">已归档</h2>
          <p className="mb-2 px-1 text-[11px] text-mute">归档不会删除历史记录。</p>
          <div className="space-y-2">
            {archived.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface/60 px-4 py-3"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full opacity-50"
                  style={{ background: task.color }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] text-soft">{task.name}</p>
                  <p className="text-[11px] text-mute">
                    1 {task.unit} = {fmtPoints(task.pointsPerUnit)} 点
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void setArchived(task.id, false)}
                  className="shrink-0 rounded-full border border-line px-3 py-1 text-[11px] text-soft transition hover:bg-canvas"
                >
                  恢复
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
