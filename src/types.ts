export interface Task {
  id: string
  name: string
  /** 计量单位，例如 页 / 次 / 分钟 */
  unit: string
  pointsPerUnit: number
  color: string
  order: number
  archived: boolean
  createdAt: number
}

export interface LogEntry {
  id: string
  taskId: string
  amount: number
  /** 落账时快照，之后修改任务点数不影响历史 */
  points: number
  at: number
  note?: string
}

export interface ActiveSession {
  taskId: string
  startedAt: number
}

export interface Backup {
  app: string
  schemaVersion: number
  exportedAt: number
  tasks: Task[]
  logs: LogEntry[]
}
