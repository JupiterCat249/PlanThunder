import { useState } from 'react'
import type { Task } from '../types'
import { round2, uid } from '../lib/domain'
import { Sheet } from './Sheet'
import { Icon } from './icons'

interface TaskSheetProps {
  task?: Task
  onClose: () => void
  onSave: (task: Task) => void | Promise<void>
  onArchive?: () => void
  onDelete?: () => void
}

const UNITS = ['页', '次', '分钟', '小时', '节', '个']
const COLORS = [
  '#EA580C',
  '#D97706',
  '#16A34A',
  '#0D9488',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#78716C',
]

export function TaskSheet({ task, onClose, onSave, onArchive, onDelete }: TaskSheetProps) {
  const [name, setName] = useState(task?.name ?? '')
  const [unitChoice, setUnitChoice] = useState(() => {
    if (!task) return '页'
    return UNITS.includes(task.unit) ? task.unit : '自定义'
  })
  const [customUnit, setCustomUnit] = useState(() =>
    task && !UNITS.includes(task.unit) ? task.unit : '',
  )
  const [points, setPoints] = useState(task ? String(task.pointsPerUnit) : '3')
  const [color, setColor] = useState(task?.color ?? COLORS[0])

  const unit = unitChoice === '自定义' ? customUnit.trim() : unitChoice
  const pointsValue = Number(points)
  const valid =
    name.trim().length > 0 &&
    unit.length > 0 &&
    Number.isFinite(pointsValue) &&
    pointsValue > 0

  const submit = () => {
    if (!valid) return
    const now = Date.now()
    void onSave({
      id: task?.id ?? uid(),
      name: name.trim(),
      unit,
      pointsPerUnit: round2(pointsValue),
      color,
      order: task?.order ?? 0,
      archived: task?.archived ?? false,
      createdAt: task?.createdAt ?? now,
    })
  }

  return (
    <Sheet onClose={onClose} label={task ? '编辑任务' : '新建任务'}>
      <div className="flex items-start justify-between">
        <h2 className="mt-1 text-lg font-semibold">{task ? '编辑任务' : '新建任务'}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-mute transition hover:bg-canvas"
          aria-label="关闭"
        >
          <Icon name="x" className="h-4 w-4" />
        </button>
      </div>

      <label className="mt-5 block">
        <span className="text-[12px] text-mute">名称</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="比如 画画"
          maxLength={24}
          autoFocus
          className="mt-1.5 w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-[15px] outline-none transition placeholder:text-mute focus:border-accent/40"
        />
      </label>

      <div className="mt-4">
        <span className="text-[12px] text-mute">计量单位</span>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {[...UNITS, '自定义'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setUnitChoice(item)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] transition ${
                unitChoice === item
                  ? 'bg-ink text-canvas'
                  : 'bg-canvas text-soft hover:bg-line/60'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        {unitChoice === '自定义' && (
          <input
            value={customUnit}
            onChange={(event) => setCustomUnit(event.target.value)}
            placeholder="自定义单位，比如 张"
            maxLength={6}
            className="mt-2 w-full rounded-2xl border border-line bg-canvas px-4 py-2.5 text-[14px] outline-none placeholder:text-mute focus:border-accent/40"
          />
        )}
      </div>

      <label className="mt-4 block">
        <span className="text-[12px] text-mute">每 1 {unit || '单位'} 值多少点</span>
        <input
          value={points}
          onChange={(event) => setPoints(event.target.value)}
          inputMode="decimal"
          className="num mt-1.5 w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-[15px] outline-none transition focus:border-accent/40"
        />
        <span className="mt-1.5 block text-[11px] text-mute">
          按重要性自己定。这个数字只属于你，不做跨人比较。
        </span>
      </label>

      <div className="mt-4">
        <span className="text-[12px] text-mute">颜色</span>
        <div className="mt-2 flex flex-wrap gap-2.5">
          {COLORS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setColor(item)}
              aria-label={`选择颜色 ${item}`}
              className={`h-8 w-8 rounded-full transition ${
                color === item ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
              }`}
              style={{ background: item }}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={submit}
        disabled={!valid}
        className="mt-6 w-full rounded-2xl bg-accent py-3.5 text-[15px] font-semibold text-white transition active:scale-[0.99] disabled:opacity-40"
      >
        保存
      </button>

      {task && (onArchive || onDelete) && (
        <div className="mt-4 flex justify-center gap-6 text-[12px] text-mute">
          {onArchive && (
            <button type="button" onClick={onArchive} className="hover:text-ink">
              {task.archived ? '恢复这个任务' : '归档这个任务'}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('永久删除这个任务和它的全部记录？此操作不可撤销。')) {
                  onDelete()
                }
              }}
              className="hover:text-red-600"
            >
              永久删除
            </button>
          )}
        </div>
      )}
    </Sheet>
  )
}
