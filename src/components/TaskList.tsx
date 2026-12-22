import type { Task } from '../types/task'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  loading: boolean
  onUpdate: (taskId: string, changes: Pick<Task, 'title' | 'completed'>) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
}

export function TaskList({ tasks, loading, onUpdate, onDelete }: TaskListProps) {
  if (loading) {
    return <p className="status-line" aria-live="polite">Cargando tus tareas...</p>
  }

  if (tasks.length === 0) {
    return <div className="empty-state">Todavía no tienes tareas. Agrega la primera arriba.</div>
  }

  return (
    <ul className="task-list" aria-label="Lista de tareas">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  )
}
