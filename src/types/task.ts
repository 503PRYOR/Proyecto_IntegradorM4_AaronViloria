import type { Timestamp } from 'firebase/firestore'

export interface Task {
  id: string
  userId: string
  title: string
  completed: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type NewTask = Pick<Task, 'title' | 'userId'>
