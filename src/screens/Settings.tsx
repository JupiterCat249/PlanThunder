import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { Backup } from '../types'
import { useStore } from '../store'
import * as db from '../lib/db'
import { DAY_MS } from '../lib/domain'
import { fmtDate } from '../lib/format'
import { Sheet } from '../components/Sheet'
import { Icon } from '../components/icons'

function downloadJson(backup: Backup) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `planthunder-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function isBackup(value: unknown): value is Backup {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<Backup>
  return (
    candidate.app === 'planthunder' &&
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.logs)
  )
}

export function Settings() {
  const { logs, lastBackupAt, markBackup, reload, showToast } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    let alive = true
    void navigator.storage
      ?.persisted?.()
      .then((value) => {
        if (alive) setPersisted(value)
      })
      .catch(() => {
        if (alive) setPersisted(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const handleExport = async () => {
    const backup = await db.exportAll()
    downloadJson(backup)
    await markBackup()
    showToast('备份文件已导出')
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed: unknown = JSON.parse(text)
      if (!isBackup(parsed)) throw new Error('invalid')
      setPending(parsed)
    } catch {
      showToast('这个文件不是 PlanThunder 的备份')
    }
  }

  const applyImport = async (mode: 'merge' | 'replace') => {
    const backup = pending
    if (!backup) return
    await db.importAll(backup, mode)
    await reload()
    setPending(null)
    showToast(mode === 'replace' ? '已用备份覆盖' : '已合并备份')
  }

  const requestPersist = async () => {
    if (!navigator.storage?.persist) {
      showToast('这个浏览器不支持，建议定期导出备份')
      return
    }
    const granted = await navigator.storage.persist()
    setPersisted(granted)
    showToast(granted ? '已开启持久化存储' : '浏览器暂未授予，建议定期导出备份')
  }

  const backupOverdue =
    logs.length > 0 &&
    (lastBackupAt === null || Date.now() - lastBackupAt > 7 * DAY_MS)

  return (
    <div className="space-y-5">
      <h1 className="text-[19px] font-semibold tracking-tight">设置</h1>

      <section className="rounded-[28px] border border-line bg-surface p-5">
        <div className="flex items-center gap-2">
          <Icon name="shield" className="h-4 w-4 text-soft" />
          <h2 className="text-[13px] font-medium">数据与备份</h2>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-mute">
          你的记录只存在这台设备的浏览器里，不会上传到任何服务器。换设备、换浏览器或清理浏览数据都会让它消失，所以备份很重要。
        </p>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="flex w-full items-center justify-between rounded-2xl border border-line bg-canvas px-4 py-3 text-[14px] transition hover:border-accent/40"
          >
            <span>导出备份（JSON）</span>
            <Icon name="download" className="h-4 w-4 text-mute" />
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-between rounded-2xl border border-line bg-canvas px-4 py-3 text-[14px] transition hover:border-accent/40"
          >
            <span>从备份导入</span>
            <Icon name="upload" className="h-4 w-4 text-mute" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(event) => void handleFile(event)}
            className="hidden"
          />
        </div>

        <p
          className={`mt-3 text-[11px] ${backupOverdue ? 'text-accent' : 'text-mute'}`}
        >
          {lastBackupAt ? `上次备份：${fmtDate(lastBackupAt)}` : '还没有备份过'}
          {backupOverdue
            ? lastBackupAt
              ? '，已经超过一周了。'
              : '，建议先导出一份。'
            : ''}
        </p>
      </section>

      <section className="rounded-[28px] border border-line bg-surface p-5">
        <h2 className="text-[13px] font-medium">存储保护</h2>
        <p className="mt-2 text-[12px] leading-relaxed text-mute">
          浏览器在磁盘紧张时可能清掉本站数据。申请持久化存储可以降低这个风险（但不能防住「清除浏览数据」）。
        </p>
        <button
          type="button"
          onClick={() => void requestPersist()}
          disabled={persisted === true}
          className="mt-4 flex w-full items-center justify-between rounded-2xl border border-line bg-canvas px-4 py-3 text-[14px] transition hover:border-accent/40 disabled:opacity-60"
        >
          <span>{persisted === true ? '已开启持久化' : '申请持久化存储'}</span>
          <span className="flex items-center gap-1.5 text-[11px] text-mute">
            <Icon name="clock" className="h-3.5 w-3.5" />
            {persisted === null ? '检测中' : persisted ? '已开启' : '未开启'}
          </span>
        </button>
      </section>

      <section className="rounded-[28px] border border-line bg-surface p-5">
        <h2 className="text-[13px] font-medium">关于</h2>
        <p className="mt-2 text-[12px] leading-relaxed text-mute">
          这是一个投入账本，不是计划表。它记录你做了什么，不评价你没做什么。点数只涨不跌，没有断更惩罚。
        </p>
        <p className="mt-3 text-[11px] text-mute">
          PlanThunder v0.1.0 · 数据存于本地 IndexedDB
        </p>
      </section>

      {pending && (
        <Sheet onClose={() => setPending(null)} label="导入备份">
          <h2 className="text-lg font-semibold">导入这份备份？</h2>
          <p className="mt-2 text-[12px] leading-relaxed text-mute">
            包含 {pending.tasks.length} 个任务、{pending.logs.length} 条记录，导出于{' '}
            {fmtDate(pending.exportedAt)}。
          </p>
          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={() => void applyImport('merge')}
              className="w-full rounded-2xl bg-ink py-3 text-[14px] font-medium text-canvas"
            >
              合并到现有数据
            </button>
            <button
              type="button"
              onClick={() => void applyImport('replace')}
              className="w-full rounded-2xl border border-line py-3 text-[14px] text-soft"
            >
              覆盖现有数据
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="w-full py-2 text-[12px] text-mute"
            >
              取消
            </button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
