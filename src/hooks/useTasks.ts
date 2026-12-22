import { useCallback, useEffect, useState } from 'react'
import {
  createTask as createTaskRecord,
  deleteTask as deleteTaskRecord,
  subscribeToUserTasks,
  updateTask as updateTaskRecord,
} from '../services/taskService'
import type { Task } from '../types/task'

interface UseTasksResult {
  tasks: Task[]
  loading: boolean
  error: string | null
  create: (title: string) => Promise<void>
  update: (taskId: string, changes: Pick<Task, 'title' | 'completed'>) => Promise<void>
  remove: (taskId: string) => Promise<void>
  clearError: () => void
}

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : 'No se pudo completar la operación.'
}

export function useTasks(userId: string): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return subscribeToUserTasks(
      userId,
      (nextTasks) => {
        setTasks(nextTasks)
        setLoading(false)
      },
      (subscriptionError) => {
        setError(messageFromError(subscriptionError))
        setLoading(false)
      },
    )
  }, [userId])

  const runOperation = useCallback(async (operation: () => Promise<void>) => {
    setError(null)
    try {
      await operation()
    } catch (operationError) {
      setError(messageFromError(operationError))
      throw operationError
    }
  }, [])

  const create = useCallback(
    (title: string) => runOperation(() => createTaskRecord(userId, title)),
    [runOperation, userId],
  )

  const update = useCallback(
    (taskId: string, changes: Pick<Task, 'title' | 'completed'>) =>
      runOperation(() => updateTaskRecord(taskId, changes)),
    [runOperation],
  )

  const remove = useCallback(
    (taskId: string) => runOperation(() => deleteTaskRecord(taskId)),
    [runOperation],
  )

  const clearError = useCallback(() => setError(null), [])

  return { tasks, loading, error, create, update, remove, clearError }
}
