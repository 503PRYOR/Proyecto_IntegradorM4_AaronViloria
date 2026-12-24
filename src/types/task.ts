import type { Timestamp } from 'firebase/firestore'

export interface Task {
  id: string
  userId: string
  title: string
  description: string
  completed: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface TaskDraft {
  title: string
  description: string
}

export type NewTask = TaskDraft & Pick<Task, 'userId'>
export type TaskChanges = TaskDraft & Pick<Task, 'completed'>
