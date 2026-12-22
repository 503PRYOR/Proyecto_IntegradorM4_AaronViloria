import { useState, type FormEvent } from 'react'
import type { Task } from '../types/task'

interface TaskItemProps {
  task: Task
  onUpdate: (taskId: string, changes: Pick<Task, 'title' | 'completed'>) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextTitle = title.trim()
    if (!nextTitle || nextTitle === task.title) {
      setEditing(false)
      setTitle(task.title)
      return
    }

    setBusy(true)
    setActionError(null)
    try {
      await onUpdate(task.id, { title: nextTitle, completed: task.completed })
      setEditing(false)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo actualizar la tarea.')
    } finally {
      setBusy(false)
    }
  }

  async function handleToggle() {
    setBusy(true)
    setActionError(null)
    try {
      await onUpdate(task.id, { title: task.title, completed: !task.completed })
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo actualizar la tarea.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    setActionError(null)
    try {
      await onDelete(task.id)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo eliminar la tarea.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="task-row">
      <input
        className="task-checkbox"
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        disabled={busy}
        aria-label={`${task.completed ? 'Marcar pendiente' : 'Marcar completa'}: ${task.title}`}
      />
      <div className="task-content">
        {editing ? (
          <form className="task-form" onSubmit={handleSave}>
            <label className="sr-only" htmlFor={`edit-${task.id}`}>Editar tarea</label>
            <input
              id={`edit-${task.id}`}
              className="task-input"
              maxLength={200}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              autoFocus
            />
            <button className="button button-small" type="submit" disabled={busy}>Guardar</button>
            <button
              className="button button-secondary button-small"
              type="button"
              onClick={() => {
                setEditing(false)
                setTitle(task.title)
              }}
            >
              Cancelar
            </button>
          </form>
        ) : (
          <span className={`task-title${task.completed ? ' task-title-complete' : ''}`}>
            {task.title}
          </span>
        )}
      </div>
      {!editing && (
        <div className="task-actions">
          <button
            className="button button-secondary button-small"
            type="button"
            onClick={() => setEditing(true)}
            disabled={busy}
            aria-label={`Editar ${task.title}`}
          >
            Editar
          </button>
          <button
            className="button button-danger button-small"
            type="button"
            onClick={handleDelete}
            disabled={busy}
            aria-label={`Eliminar ${task.title}`}
          >
            Eliminar
          </button>
        </div>
      )}
      {actionError && <p className="notice" role="alert">{actionError}</p>}
    </li>
  )
}
