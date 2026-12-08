import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Backup, LogEntry, Task } from '../types'

interface PlanDB extends DBSchema {
  tasks: { key: string; value: Task }
  logs: {
    key: string
    value: LogEntry
    indexes: { 'by-task': string }
  }
  meta: { key: string; value: { key: string; value: unknown } }
}

const DB_NAME = 'planthunder'
const DB_VERSION = 1

let connection: Promise<IDBPDatabase<PlanDB>> | null = null

function db(): Promise<IDBPDatabase<PlanDB>> {
  if (!connection) {
    connection = openDB<PlanDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        database.createObjectStore('tasks', { keyPath: 'id' })
        const logs = database.createObjectStore('logs', { keyPath: 'id' })
        logs.createIndex('by-task', 'taskId')
        database.createObjectStore('meta', { keyPath: 'key' })
      },
    })
  }
  return connection
}

export async function loadAll(): Promise<{ tasks: Task[]; logs: LogEntry[] }> {
  const database = await db()
  const [tasks, logs] = await Promise.all([
    database.getAll('tasks'),
    database.getAll('logs'),
  ])
  tasks.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt)
  logs.sort((a, b) => a.at - b.at)
  return { tasks, logs }
}

export async function putTask(task: Task): Promise<void> {
  await (await db()).put('tasks', task)
}

export async function addLog(entry: LogEntry): Promise<void> {
  await (await db()).put('logs', entry)
}

export async function deleteLog(id: string): Promise<void> {
  await (await db()).delete('logs', id)
}

export async function deleteTaskDeep(taskId: string): Promise<void> {
  const database = await db()
  const all = await database.getAll('logs')
  const doomed = all.filter((entry) => entry.taskId === taskId).map((entry) => entry.id)
  const tx = database.transaction(['tasks', 'logs'], 'readwrite')
  await Promise.all([
    tx.objectStore('tasks').delete(taskId),
    ...doomed.map((id) => tx.objectStore('logs').delete(id)),
  ])
  await tx.done
}

export async function readMeta<T>(key: string, fallback: T): Promise<T> {
  const row = await (await db()).get('meta', key)
  return row === undefined ? fallback : (row.value as T)
}

export async function writeMeta(key: string, value: unknown): Promise<void> {
  await (await db()).put('meta', { key, value })
}

export async function exportAll(): Promise<Backup> {
  const { tasks, logs } = await loadAll()
  return {
    app: 'planthunder',
    schemaVersion: DB_VERSION,
    exportedAt: Date.now(),
    tasks,
    logs,
  }
}

export async function importAll(
  backup: Backup,
  mode: 'merge' | 'replace',
): Promise<void> {
  const database = await db()
  if (mode === 'replace') {
    const clearTx = database.transaction(['tasks', 'logs'], 'readwrite')
    await Promise.all([
      clearTx.objectStore('tasks').clear(),
      clearTx.objectStore('logs').clear(),
    ])
    await clearTx.done
  }
  const tx = database.transaction(['tasks', 'logs'], 'readwrite')
  await Promise.all([
    ...backup.tasks.map((task) => tx.objectStore('tasks').put(task)),
    ...backup.logs.map((log) => tx.objectStore('logs').put(log)),
  ])
  await tx.done
}
