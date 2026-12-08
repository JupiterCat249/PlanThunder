import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { ActiveSession, LogEntry, Task } from './types'
import * as db from './lib/db'
import { pointsFor, uid } from './lib/domain'
import { fmtPoints } from './lib/format'

export interface ToastState {
  id: number
  message: string
  undoLabel?: string
  onUndo?: () => void | Promise<void>
}

interface UndoAction {
  label: string
  run: () => void | Promise<void>
}

interface StoreValue {
  ready: boolean
  tasks: Task[]
  logs: LogEntry[]
  session: ActiveSession | null
  lastBackupAt: number | null
  toast: ToastState | null
  addLog: (taskId: string, amount: number, note?: string) => Promise<void>
  saveTask: (task: Task) => Promise<void>
  setArchived: (taskId: string, archived: boolean) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  startSession: (taskId: string) => Promise<void>
  stopSession: () => Promise<void>
  markBackup: () => Promise<void>
  reload: () => Promise<void>
  showToast: (message: string, undo?: UndoAction) => void
  dismissToast: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [tasks, setTasks] = useState<Task[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [session, setSession] = useState<ActiveSession | null>(null)
  const [lastBackupAt, setLastBackupAt] = useState<number | null>(null)
  const [toast, setToast] = useState<ToastState | null>(null)

  const toastSeq = useRef(0)
  const tasksRef = useRef<Task[]>([])
  const sessionRef = useRef<ActiveSession | null>(null)

  useEffect(() => {
    tasksRef.current = tasks
  }, [tasks])

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const showToast = useCallback((message: string, undo?: UndoAction) => {
    toastSeq.current += 1
    setToast({
      id: toastSeq.current,
      message,
      undoLabel: undo?.label,
      onUndo: undo?.run,
    })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 5200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const reload = useCallback(async () => {
    const data = await db.loadAll()
    setTasks(data.tasks)
    setLogs(data.logs)
  }, [])

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [data, storedSession, storedBackup] = await Promise.all([
          db.loadAll(),
          db.readMeta<ActiveSession | null>('session', null),
          db.readMeta<number | null>('lastBackupAt', null),
        ])
        if (!alive) return
        const stale =
          storedSession !== null &&
          Date.now() - storedSession.startedAt > 12 * 3_600_000
        if (stale) await db.writeMeta('session', null)
        setTasks(data.tasks)
        setLogs(data.logs)
        setSession(stale ? null : storedSession)
        setLastBackupAt(storedBackup)
        setReady(true)
        if (stale) showToast('上次的计时超过 12 小时，已自动结束')
      } catch {
        if (!alive) return
        setReady(true)
        showToast('这个浏览器无法使用本地存储，记录不会被保存')
      }
    })()
    return () => {
      alive = false
    }
  }, [showToast])

  const addLog = useCallback(
    async (taskId: string, amount: number, note?: string) => {
      const task = tasksRef.current.find((item) => item.id === taskId)
      if (!task) return
      const trimmedNote = note?.trim()
      const entry: LogEntry = {
        id: uid(),
        taskId,
        amount,
        points: pointsFor(task, amount),
        at: Date.now(),
        ...(trimmedNote ? { note: trimmedNote } : {}),
      }
      await db.addLog(entry)
      setLogs((previous) => [...previous, entry])
      showToast(`+${fmtPoints(entry.points)} 点 · ${task.name}`, {
        label: '撤销',
        run: async () => {
          await db.deleteLog(entry.id)
          setLogs((previous) => previous.filter((item) => item.id !== entry.id))
        },
      })
    },
    [showToast],
  )

  const saveTask = useCallback(async (task: Task) => {
    const existing = tasksRef.current
    const isNew = !existing.some((item) => item.id === task.id)
    const order = isNew ? Math.max(0, ...existing.map((item) => item.order)) + 1 : task.order
    const next: Task = { ...task, order }
    await db.putTask(next)
    setTasks((previous) =>
      previous.some((item) => item.id === next.id)
        ? previous.map((item) => (item.id === next.id ? next : item))
        : [...previous, next],
    )
  }, [])

  const setArchived = useCallback(async (taskId: string, archived: boolean) => {
    const task = tasksRef.current.find((item) => item.id === taskId)
    if (!task) return
    const next: Task = { ...task, archived }
    await db.putTask(next)
    setTasks((previous) => previous.map((item) => (item.id === taskId ? next : item)))
  }, [])

  const deleteTask = useCallback(async (taskId: string) => {
    await db.deleteTaskDeep(taskId)
    setTasks((previous) => previous.filter((item) => item.id !== taskId))
    setLogs((previous) => previous.filter((item) => item.taskId !== taskId))
    if (sessionRef.current?.taskId === taskId) {
      await db.writeMeta('session', null)
      setSession(null)
    }
  }, [])

  const startSession = useCallback(async (taskId: string) => {
    const next: ActiveSession = { taskId, startedAt: Date.now() }
    await db.writeMeta('session', next)
    setSession(next)
  }, [])

  const stopSession = useCallback(async () => {
    await db.writeMeta('session', null)
    setSession(null)
  }, [])

  const markBackup = useCallback(async () => {
    const now = Date.now()
    await db.writeMeta('lastBackupAt', now)
    setLastBackupAt(now)
  }, [])

  const value: StoreValue = {
    ready,
    tasks,
    logs,
    session,
    lastBackupAt,
    toast,
    addLog,
    saveTask,
    setArchived,
    deleteTask,
    startSession,
    stopSession,
    markBackup,
    reload,
    showToast,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore 必须在 StoreProvider 内使用')
  return value
}
