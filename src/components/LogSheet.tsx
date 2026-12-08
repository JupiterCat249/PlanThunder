import { useMemo, useState } from 'react'
import type { Task } from '../types'
import { pointsFor, round2 } from '../lib/domain'
import { fmtPoints } from '../lib/format'
import { Sheet } from './Sheet'
import { Icon } from './icons'

interface LogSheetProps {
  task: Task
  defaultAmount: number
  onClose: () => void
  onSubmit: (amount: number, note?: string) => void
}

const PRESETS = [1, 2, 3, 5, 10]

export function LogSheet({ task, defaultAmount, onClose, onSubmit }: LogSheetProps) {
  const [amount, setAmount] = useState(() => Math.max(0.5, round2(defaultAmount)))
  const [note, setNote] = useState('')
  const points = useMemo(() => pointsFor(task, amount), [task, amount])

  const step = (delta: number) =>
    setAmount((current) => Math.max(0.5, round2(current + delta)))

  return (
    <Sheet onClose={onClose} label="记录一笔">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] tracking-wide text-mute">记录一笔</p>
          <h2 className="mt-1 flex items-center gap-2 text-lg font-semibold">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: task.color }}
            />
            {task.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-mute transition hover:bg-canvas"
          aria-label="关闭"
        >
          <Icon name="x" className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-7 flex items-center justify-center gap-7">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={amount <= 0.5}
          className="grid h-12 w-12 place-items-center rounded-full border border-line text-xl text-soft transition active:scale-95 disabled:opacity-30"
          aria-label="减少"
        >
          −
        </button>
        <div className="min-w-24 text-center">
          <div className="num text-4xl font-semibold leading-none">{amount}</div>
          <div className="mt-1.5 text-[12px] text-mute">{task.unit}</div>
        </div>
        <button
          type="button"
          onClick={() => step(1)}
          className="grid h-12 w-12 place-items-center rounded-full border border-line text-xl text-soft transition active:scale-95"
          aria-label="增加"
        >
          ＋
        </button>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setAmount(preset)}
            className={`num rounded-full px-3.5 py-1.5 text-[13px] transition ${
              amount === preset
                ? 'bg-ink text-canvas'
                : 'bg-canvas text-soft hover:bg-line/60'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="备注（可选）"
        maxLength={80}
        className="mt-5 w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-[14px] outline-none transition placeholder:text-mute focus:border-accent/40"
      />

      <button
        type="button"
        onClick={() => onSubmit(amount, note)}
        className="mt-5 w-full rounded-2xl bg-accent py-3.5 text-[15px] font-semibold text-white transition active:scale-[0.99]"
      >
        记一笔 +{fmtPoints(points)} 点
      </button>
    </Sheet>
  )
}
