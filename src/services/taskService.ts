import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { getFirebaseDb } from '../config/firestore'
import type { Task, TaskChanges, TaskDraft } from '../types/task'

const tasksCollection = 'tasks'

export function subscribeToUserTasks(
  userId: string,
  onTasks: (tasks: Task[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const tasksQuery = query(
    collection(getFirebaseDb(), tasksCollection),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  )

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks = snapshot.docs.map((taskDocument) => {
        const data = taskDocument.data()
        return {
          id: taskDocument.id,
          ...data,
          description: typeof data.description === 'string' ? data.description : '',
        } as Task
      })
      onTasks(tasks)
    },
    onError,
  )
}

export async function createTask(userId: string, task: TaskDraft): Promise<void> {
  await addDoc(collection(getFirebaseDb(), tasksCollection), {
    userId,
    title: task.title,
    description: task.description,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateTask(
  taskId: string,
  changes: TaskChanges,
): Promise<void> {
  await updateDoc(doc(getFirebaseDb(), tasksCollection, taskId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(getFirebaseDb(), tasksCollection, taskId))
}
