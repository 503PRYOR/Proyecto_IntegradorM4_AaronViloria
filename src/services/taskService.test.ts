import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createTask, subscribeToUserTasks } from './taskService'

const firestoreMocks = vi.hoisted(() => ({
  addDoc: vi.fn(),
  collection: vi.fn(),
  deleteDoc: vi.fn(),
  doc: vi.fn(),
  getFirebaseDb: vi.fn(),
  onSnapshot: vi.fn(),
  orderBy: vi.fn(),
  query: vi.fn(),
  serverTimestamp: vi.fn(),
  updateDoc: vi.fn(),
  where: vi.fn(),
}))

vi.mock('firebase/firestore', () => ({
  addDoc: firestoreMocks.addDoc,
  collection: firestoreMocks.collection,
  deleteDoc: firestoreMocks.deleteDoc,
  doc: firestoreMocks.doc,
  onSnapshot: firestoreMocks.onSnapshot,
  orderBy: firestoreMocks.orderBy,
  query: firestoreMocks.query,
  serverTimestamp: firestoreMocks.serverTimestamp,
  updateDoc: firestoreMocks.updateDoc,
  where: firestoreMocks.where,
}))

vi.mock('../config/firestore', () => ({
  getFirebaseDb: firestoreMocks.getFirebaseDb,
}))

describe('subscribeToUserTasks', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    firestoreMocks.getFirebaseDb.mockReturnValue('firestore-db')
    firestoreMocks.collection.mockReturnValue('tasks-collection')
    firestoreMocks.where.mockReturnValue('user-filter')
    firestoreMocks.orderBy.mockReturnValue('created-at-desc')
    firestoreMocks.query.mockReturnValue('tasks-query')
    firestoreMocks.onSnapshot.mockReturnValue(vi.fn())
  })

  it('filters by owner and orders newest tasks first in Firestore', () => {
    const onTasks = vi.fn()
    const onError = vi.fn()

    subscribeToUserTasks('user-123', onTasks, onError)

    expect(firestoreMocks.where).toHaveBeenCalledWith('userId', '==', 'user-123')
    expect(firestoreMocks.orderBy).toHaveBeenCalledWith('createdAt', 'desc')
    expect(firestoreMocks.query).toHaveBeenCalledWith(
      'tasks-collection',
      'user-filter',
      'created-at-desc',
    )
    expect(firestoreMocks.onSnapshot).toHaveBeenCalledWith(
      'tasks-query',
      expect.any(Function),
      onError,
    )
  })
})

describe('createTask', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    firestoreMocks.getFirebaseDb.mockReturnValue('firestore-db')
    firestoreMocks.collection.mockReturnValue('tasks-collection')
    firestoreMocks.serverTimestamp.mockReturnValue('server-time')
  })

  it('persists the optional description as a string', async () => {
    await createTask('user-123', {
      title: 'Revisar el proyecto',
      description: '',
    })

    expect(firestoreMocks.addDoc).toHaveBeenCalledWith('tasks-collection', {
      userId: 'user-123',
      title: 'Revisar el proyecto',
      description: '',
      completed: false,
      createdAt: 'server-time',
      updatedAt: 'server-time',
    })
  })
})
