import { useState } from 'react'
import type { Task } from './types'
import { useStore } from './store'
import { Home } from './screens/Home'
import { Stats } from './screens/Stats'
import { Tasks } from './screens/Tasks'
import { Settings } from './screens/Settings'
import { LogSheet } from './components/LogSheet'
import { TaskSheet } from './components/TaskSheet'
import { FocusView } from './components/FocusView'
import { SessionBanner } from './components/SessionBanner'
import { Toast } from './components/Toast'
import { Icon, type IconName } from './components/icons'

type Tab = 'home' | 'stats' | 'tasks' | 'settings'

const TABS: { key: Tab; label: string; icon: IconName }[] = [
  { key: 'home', label: '首页', icon: 'home' },
  { key: 'stats', label: '统计', icon: 'chart' },
  { key: 'tasks', label: '任务', icon: 'list' },
  { key: 'settings', label: '设置', icon: 'settings' },
]

export default function App() {
  const store = useStore()
  const [tab, setTab] = useState<Tab>('home')
  const [logTarget, setLogTarget] = useState<{
    task: Task
    amount: number
    fromSession?: boolean
  } | null>(null)
  const [editor, setEditor] = useState<{ task?: Task } | null>(null)
  const [focus, setFocus] = useState(false)

  if (!store.ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-[13px] text-mute">
        正在打开你的账本…
      </div>
    )
  }

  const activeSession = store.session
  const sessionTask = activeSession
    ? store.tasks.find((task) => task.id === activeSession.taskId)
    : undefined

  const startFocus = async (task: Task) => {
    if (activeSession && activeSession.taskId !== task.id) {
      const other = store.tasks.find((item) => item.id === activeSession.taskId)
      const confirmed = window.confirm(
        `正在为「${other?.name ?? '另一个任务'}」计时，要改为「${task.name}」吗？`,
      )
      if (!confirmed) return
    }
    await store.startSession(task.id)
    setFocus(true)
  }

  const finishSession = async (elapsedOverride?: number) => {
    const task = sessionTask
    const session = activeSession
    if (!task || !session) return
    const elapsed = Math.min(
      elapsedOverride ?? Date.now() - session.startedAt,
      12 * 3_600_000,
    )
    setFocus(false)

    let amount = 1
    if (task.unit === '分钟') amount = Math.max(1, Math.round(elapsed / 60_000))
    else if (task.unit === '小时')
      amount = Math.max(0.5, Math.round((elapsed / 3_600_000) * 10) / 10)

    // 先不结束会话：如果关掉弹窗没记录，计时还留着，可以再收一次
    setLogTarget({ task, amount, fromSession: true })
  }

  const discardSession = async () => {
    setFocus(false)
    await store.stopSession()
  }

  const submitLog = async (amount: number, note?: string) => {
    const target = logTarget
    if (!target) return
    setLogTarget(null)
    if (target.fromSession) await store.stopSession()
    await store.addLog(target.task.id, amount, note)
  }

  const saveEditor = async (task: Task) => {
    await store.saveTask(task)
    setEditor(null)
  }

  const archiveEditor = async () => {
    const task = editor?.task
    if (!task) return
    await store.setArchived(task.id, !task.archived)
    setEditor(null)
  }

  const deleteEditor = async () => {
    const task = editor?.task
    if (!task) return
    await store.deleteTask(task.id)
    setEditor(null)
  }

  const undoToast = () => {
    const action = store.toast?.onUndo
    store.dismissToast()
    if (action) void action()
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 hidden border-b border-line bg-canvas/85 backdrop-blur sm:block">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[13px] text-accent">
              ⚡
            </span>
            <span className="text-[14px] font-semibold tracking-tight">PlanThunder</span>
          </div>
          <nav className="flex gap-1">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] transition ${
                  tab === item.key ? 'bg-ink text-canvas' : 'text-soft hover:bg-line/60'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="safe-top mx-auto w-full max-w-2xl px-4 pb-28 sm:px-6 sm:pb-14">
        {sessionTask && activeSession && !focus && !logTarget && (
          <SessionBanner
            task={sessionTask}
            startedAt={activeSession.startedAt}
            onOpen={() => setFocus(true)}
            onStop={() => void finishSession()}
          />
        )}

        {tab === 'home' && (
          <Home
            onQuickLog={(task) => void store.addLog(task.id, 1)}
            onOpenLog={(task) => setLogTarget({ task, amount: 1 })}
            onStart={(task) => void startFocus(task)}
            onManage={() => setTab('tasks')}
            onOpenSettings={() => setTab('settings')}
          />
        )}
        {tab === 'stats' && <Stats />}
        {tab === 'tasks' && (
          <Tasks
            onCreate={() => setEditor({})}
            onEdit={(task) => setEditor({ task })}
          />
        )}
        {tab === 'settings' && <Settings />}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur sm:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto grid max-w-2xl grid-cols-4">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] transition ${
                tab === item.key ? 'text-accent' : 'text-mute'
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {store.toast && !focus && <Toast toast={store.toast} onUndo={undoToast} />}

      {logTarget && (
        <LogSheet
          task={logTarget.task}
          defaultAmount={logTarget.amount}
          onClose={() => setLogTarget(null)}
          onSubmit={(amount, note) => void submitLog(amount, note)}
        />
      )}

      {editor && (
        <TaskSheet
          task={editor.task}
          onClose={() => setEditor(null)}
          onSave={(task) => void saveEditor(task)}
          onArchive={editor.task ? () => void archiveEditor() : undefined}
          onDelete={editor.task ? () => void deleteEditor() : undefined}
        />
      )}

      {focus && sessionTask && activeSession && (
        <FocusView
          task={sessionTask}
          startedAt={activeSession.startedAt}
          onFinish={(elapsed) => void finishSession(elapsed)}
          onMinimize={() => setFocus(false)}
          onDiscard={() => void discardSession()}
        />
      )}
    </div>
  )
}
