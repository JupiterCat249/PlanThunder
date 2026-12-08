import { useMemo, useState } from 'react'
import { useStore } from '../store'
import {
  DAY_MS,
  activeDays,
  buildSeries,
  countLogs,
  sumPoints,
  taskStats,
  todayStart,
} from '../lib/domain'
import { fmtPoints, relTime } from '../lib/format'
import { Curve } from '../components/Curve'

const RANGES = [
  { key: 7, label: '近 7 天' },
  { key: 30, label: '近 30 天' },
  { key: 0, label: '全部' },
]

export function Stats() {
  const { tasks, logs } = useStore()
  const [days, setDays] = useState(30)

  const since = days === 0 ? 0 : todayStart() - (days - 1) * DAY_MS
  const series = useMemo(
    () => buildSeries(logs, days === 0 ? null : days),
    [logs, days],
  )
  const points = useMemo(() => sumPoints(logs, since), [logs, since])
  const entries = useMemo(() => countLogs(logs, since), [logs, since])
  const daysActive = useMemo(() => activeDays(logs, since), [logs, since])
  const stats = useMemo(() => taskStats(tasks, logs, since), [tasks, logs, since])

  const ranked = useMemo(
    () => [...stats].sort((a, b) => b.points - a.points),
    [stats],
  )
  const withPoints = ranked.filter((stat) => stat.points > 0)
  const activeTasks = ranked.filter((stat) => !stat.task.archived)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[19px] font-semibold tracking-tight">统计</h1>
        <div className="flex rounded-full bg-surface p-0.5 ring-1 ring-line">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setDays(item.key)}
              className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                days === item.key ? 'bg-ink text-canvas' : 'text-mute'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: '投入点数', value: fmtPoints(points) },
          { label: '记录笔数', value: String(entries) },
          { label: '活跃天数', value: String(daysActive) },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-line bg-surface px-3 py-3"
          >
            <p className="text-[11px] text-mute">{item.label}</p>
            <p className="num mt-1 text-[19px] font-semibold leading-none">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {logs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-12 text-center">
          <p className="text-[14px] font-medium">还没有数据</p>
          <p className="mt-2 text-[12px] text-mute">
            去首页记一笔，这里就会长出东西来。
          </p>
        </div>
      ) : (
        <>
          <section className="rounded-[28px] border border-line bg-surface p-5">
            <p className="text-[12px] font-medium text-soft">累积投入</p>
            <div className="mt-3">
              <Curve points={series} height={160} />
            </div>
            <p className="mt-1 text-[11px] text-mute">
              曲线只会往上。断更不会让它掉下来。
            </p>
          </section>

          <section className="rounded-[28px] border border-line bg-surface p-5">
            <p className="text-[12px] font-medium text-soft">投入分布</p>
            {withPoints.length === 0 ? (
              <p className="mt-3 text-[12px] text-mute">这个时间段还没有记录。</p>
            ) : (
              <div className="mt-4 space-y-4">
                {withPoints.map((stat) => (
                  <div key={stat.task.id}>
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: stat.task.color }}
                        />
                        {stat.task.name}
                      </span>
                      <span className="num text-[12px] text-mute">
                        {fmtPoints(stat.points)} 点 · {Math.round(stat.share * 100)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(2, stat.share * 100)}%`,
                          background: stat.task.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[28px] border border-line bg-surface p-5">
            <p className="text-[12px] font-medium text-soft">任务明细</p>
            <div className="mt-1 divide-y divide-line/70">
              {activeTasks.map((stat) => (
                <div key={stat.task.id} className="flex items-center gap-3 py-3">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: stat.task.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px]">{stat.task.name}</p>
                    <p className="text-[11px] text-mute">
                      {stat.lastAt ? `上次：${relTime(stat.lastAt)}` : '还没记录'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="num text-[13px] font-medium">
                      {fmtPoints(stat.points)}
                    </p>
                    <p className="num text-[11px] text-mute">{stat.count} 笔</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
