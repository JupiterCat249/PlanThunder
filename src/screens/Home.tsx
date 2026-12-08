import { useMemo, useState } from 'react'
import type { Task } from '../types'
import { useStore } from '../store'
import { DAY_MS, buildSeries, sumPoints, todayStart, uid } from '../lib/domain'
import { fmtDate, fmtPoints, fmtShortDate, relTime } from '../lib/format'
import { Curve } from '../components/Curve'
import { TaskCard } from '../components/TaskCard'
import { Icon } from '../components/icons'

interface Preset {
  name: string
  unit: string
  pointsPerUnit: number
  color: string
}

const PRESETS: Preset[] = [
  { name: '画画', unit: '页', pointsPerUnit: 3, color: '#EA580C' },
  { name: '看书', unit: '页', pointsPerUnit: 2, color: '#16A34A' },
  { name: '学习教程', unit: '节', pointsPerUnit: 5, color: '#2563EB' },
  { name: '练习乐器', unit: '分钟', pointsPerUnit: 1, color: '#7C3AED' },
]

interface HomeProps {
  onQuickLog: (task: Task) => void
  onOpenLog: (task: Task) => void
  onStart: (task: Task) => void
  onManage: () => void
  onOpenSettings: () => void
}

export function Home({
  onQuickLog,
  onOpenLog,
  onStart,
  onManage,
  onOpenSettings,
}: HomeProps) {
  const { tasks, logs, lastBackupAt, saveTask } = useStore()
  const [range, setRange] = useState(30)

  const activeTasks = useMemo(() => tasks.filter((task) => !task.archived), [tasks])
  const total = useMemo(() => sumPoints(logs), [logs])
  const todayPoints = useMemo(() => sumPoints(logs, todayStart()), [logs])
  const series = useMemo(
    () => buildSeries(logs, range === 0 ? null : range),
    [logs, range],
  )
  const todayCounts = useMemo(() => {
    const start = todayStart()
    const counts = new Map<string, number>()
    for (const log of logs) {
      if (log.at >= start) counts.set(log.taskId, (counts.get(log.taskId) ?? 0) + 1)
    }
    return counts
  }, [logs])
  const recent = useMemo(() => logs.slice(-6).reverse(), [logs])
  const taskById = useMemo(
    () => new Map(tasks.map((task) => [task.id, task])),
    [tasks],
  )

  const backupOverdue =
    logs.length > 0 &&
    (lastBackupAt === null || Date.now() - lastBackupAt > 7 * DAY_MS)

  const addPreset = (preset: Preset) => {
    void saveTask({
      id: uid(),
      name: preset.name,
      unit: preset.unit,
      pointsPerUnit: preset.pointsPerUnit,
      color: preset.color,
      order: 0,
      archived: false,
      createdAt: Date.now(),
    })
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-line bg-surface p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[12px] text-mute">总投入</p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="num text-[40px] font-semibold leading-none tracking-tight">
                {fmtPoints(total)}
              </span>
              <span className="text-[13px] text-mute">点</span>
            </div>
          </div>
          <div className="rounded-2xl bg-accent-weak px-3.5 py-2 text-right">
            <p className="text-[11px] text-accent/70">今天</p>
            <p className="num mt-0.5 text-[14px] font-semibold text-accent">
              +{fmtPoints(todayPoints)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-[12px] font-medium text-soft">累积投入</p>
          <div className="flex rounded-full bg-canvas p-0.5">
            {[
              { key: 30, label: '近 30 天' },
              { key: 0, label: '全部' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRange(item.key)}
                className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                  range === item.key ? 'bg-surface text-ink shadow-sm' : 'text-mute'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2">
          <Curve points={series} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-mute">
          <span>{fmtShortDate(series[0].t)}</span>
          <span>今天</span>
        </div>

        {logs.length === 0 && (
          <p className="mt-3 text-center text-[12px] text-mute">
            记录第一笔，曲线就从这里开始。
          </p>
        )}
      </section>

      {activeTasks.length === 0 ? (
        <section className="rounded-[28px] border border-dashed border-line bg-surface/60 p-6 text-center">
          <p className="text-[15px] font-medium">还没有任务</p>
          <p className="mx-auto mt-2 max-w-[18rem] text-[12px] leading-relaxed text-mute">
            先加一件「今天就可以做」的小事。它不需要是今天必须完成的事。
          </p>
          <div className="mt-5 space-y-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => addPreset(preset)}
                className="flex w-full items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-left transition active:scale-[0.99]"
              >
                <span className="flex items-center gap-2 text-[14px]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: preset.color }}
                  />
                  {preset.name}
                </span>
                <span className="num text-[12px] text-mute">
                  1 {preset.unit} = {preset.pointsPerUnit} 点
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onManage}
            className="mt-4 text-[12px] text-accent underline underline-offset-4"
          >
            或者自己建一个
          </button>
        </section>
      ) : (
        <section>
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[13px] font-medium text-soft">我的任务</h2>
            <button
              type="button"
              onClick={onManage}
              className="text-[12px] text-mute transition hover:text-ink"
            >
              管理
            </button>
          </div>
          <div className="space-y-2.5">
            {activeTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                todayCount={todayCounts.get(task.id) ?? 0}
                onQuick={() => onQuickLog(task)}
                onMore={() => onOpenLog(task)}
                onStart={() => onStart(task)}
              />
            ))}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className="mb-2 px-1 text-[13px] font-medium text-soft">最近记录</h2>
          <div className="divide-y divide-line/70 rounded-3xl border border-line bg-surface px-4 py-1">
            {recent.map((log) => {
              const task = taskById.get(log.taskId)
              return (
                <div key={log.id} className="flex items-center gap-3 py-2.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: task?.color ?? '#c9c3ba' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px]">{task?.name ?? '已删除的任务'}</p>
                    <p className="truncate text-[11px] text-mute">
                      {log.amount} {task?.unit ?? ''} · {relTime(log.at)}
                      {log.note ? ` · ${log.note}` : ''}
                    </p>
                  </div>
                  <span className="num shrink-0 text-[13px] font-medium text-accent">
                    +{fmtPoints(log.points)}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {backupOverdue && (
        <p className="px-1 pb-2 text-[11px] leading-relaxed text-mute">
          数据只在这台设备上。
          {lastBackupAt ? `上次备份：${fmtDate(lastBackupAt)}。` : '还没有备份过。'}
          <button
            type="button"
            onClick={onOpenSettings}
            className="text-accent underline underline-offset-2"
          >
            去导出
          </button>
        </p>
      )}

      {logs.length > 0 && (
        <p className="flex items-center justify-center gap-1.5 pb-2 text-[11px] text-mute">
          <Icon name="shield" className="h-3.5 w-3.5" />
          只涨不跌。这里没有断更惩罚。
        </p>
      )}
    </div>
  )
}
