import { useState, type FormEvent } from 'react'
import type { Task, TaskChanges } from '../types/task'

interface TaskItemProps {
  task: Task
  onUpdate: (taskId: string, changes: TaskChanges) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextTitle = title.trim()
    const nextDescription = description.trim()
    const currentDescription = task.description ?? ''
    if (!nextTitle) {
      setEditing(false)
      setTitle(task.title)
      setDescription(currentDescription)
      return
    }

    if (nextTitle === task.title && nextDescription === currentDescription) {
      setEditing(false)
      setTitle(task.title)
      setDescription(currentDescription)
      return
    }

    setBusy(true)
    setActionError(null)
    try {
      await onUpdate(task.id, {
        title: nextTitle,
        description: nextDescription,
        completed: task.completed,
      })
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
      await onUpdate(task.id, {
        title: task.title,
        description: task.description ?? '',
        completed: !task.completed,
      })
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
            <label className="field" htmlFor={`edit-title-${task.id}`}>
              Título
              <input
                id={`edit-title-${task.id}`}
                className="task-input"
                maxLength={200}
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                autoFocus
              />
            </label>
            <label className="field" htmlFor={`edit-description-${task.id}`}>
              Descripción (opcional)
              <textarea
                id={`edit-description-${task.id}`}
                className="task-textarea"
                maxLength={1000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <div className="task-actions">
              <button className="button button-small" type="submit" disabled={busy}>Guardar</button>
              <button
                className="button button-secondary button-small"
                type="button"
                onClick={() => {
                  setEditing(false)
                  setTitle(task.title)
                  setDescription(task.description ?? '')
                }}
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <>
            <span className={`task-title${task.completed ? ' task-title-complete' : ''}`}>
              {task.title}
            </span>
            {task.description && <p className="task-description">{task.description}</p>}
          </>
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
