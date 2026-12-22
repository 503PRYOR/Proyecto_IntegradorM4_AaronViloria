import { useState, type FormEvent } from 'react'

interface TaskFormProps {
  onSubmit: (title: string) => Promise<void>
}

export function TaskForm({ onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Escribe una tarea antes de agregarla.')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      await onSubmit(trimmedTitle)
      setTitle('')
    } catch {
      setError('No se pudo guardar la tarea. Revisa el mensaje de error y vuelve a intentar.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label className="field" htmlFor="new-task">
        <span className="sr-only">Nueva tarea</span>
        <input
          id="new-task"
          className="task-input"
          type="text"
          maxLength={200}
          placeholder="¿Qué necesitas hacer?"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (error) setError(null)
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'task-form-error' : undefined}
        />
      </label>
      <button className="button" type="submit" disabled={submitting}>
        {submitting ? 'Agregando...' : 'Agregar tarea'}
      </button>
      {error && <p className="notice" id="task-form-error" role="alert">{error}</p>}
    </form>
  )
}
