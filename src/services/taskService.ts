import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { getFirebaseDb } from '../config/firestore'
import type { Task } from '../types/task'

const tasksCollection = 'tasks'

export function subscribeToUserTasks(
  userId: string,
  onTasks: (tasks: Task[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const tasksQuery = query(
    collection(getFirebaseDb(), tasksCollection),
    where('userId', '==', userId),
  )

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      const tasks = snapshot.docs
        .map((taskDocument) => ({ id: taskDocument.id, ...taskDocument.data() }) as Task)
        .sort(
          (left, right) =>
            (right.createdAt?.toMillis() ?? 0) - (left.createdAt?.toMillis() ?? 0),
        )
      onTasks(tasks)
    },
    onError,
  )
}

export async function createTask(userId: string, title: string): Promise<void> {
  await addDoc(collection(getFirebaseDb(), tasksCollection), {
    userId,
    title,
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateTask(
  taskId: string,
  changes: Pick<Task, 'title' | 'completed'>,
): Promise<void> {
  await updateDoc(doc(getFirebaseDb(), tasksCollection, taskId), {
    ...changes,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteTask(taskId: string): Promise<void> {
  await deleteDoc(doc(getFirebaseDb(), tasksCollection, taskId))
}
