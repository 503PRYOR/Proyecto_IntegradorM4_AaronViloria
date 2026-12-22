import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmailSummaryButton } from '../components/EmailSummaryButton'
import { TaskForm } from '../components/TaskForm'
import { TaskList } from '../components/TaskList'
import { useAuth } from '../context/useAuth'
import { useTasks } from '../hooks/useTasks'
import { signOutCurrentUser } from '../services/authService'

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const { tasks, loading, error, create, update, remove, clearError } = useTasks(user!.uid)
  const completedCount = tasks.filter((task) => task.completed).length

  async function handleSignOut() {
    setSignOutError(null)
    try {
      await signOutCurrentUser()
      navigate('/login', { replace: true })
    } catch {
      setSignOutError('No se pudo cerrar la sesión. Inténtalo de nuevo.')
    }
  }

  return (
    <main className="page-shell">
      <header className="dashboard-header">
        <span className="brand"><span className="brand-mark">✓</span> Mis tareas</span>
        <div className="user-actions">
          <span className="user-email">{user?.email}</span>
          <button className="button button-secondary button-small" type="button" onClick={handleSignOut}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <section className="welcome">
        <div>
          <h1>Un paso a la vez.</h1>
          <p className="muted">Tus tareas, guardadas y sincronizadas de forma segura.</p>
        </div>
        <p className="muted">{completedCount} de {tasks.length} completadas</p>
      </section>

      <section className="task-card" aria-labelledby="tasks-heading">
        <h2 id="tasks-heading">Tu lista</h2>
        <TaskForm onSubmit={create} />
        {error && (
          <p className="notice" role="alert">
            {error}{' '}
            <button className="text-link inline-button" type="button" onClick={clearError}>
              Cerrar
            </button>
          </p>
        )}
        <TaskList tasks={tasks} loading={loading} onUpdate={update} onDelete={remove} />
        {signOutError && <p className="notice" role="alert">{signOutError}</p>}
        <footer className="task-footer">
          <span className="muted">{tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}</span>
          <EmailSummaryButton user={user!} tasks={tasks} />
        </footer>
      </section>
    </main>
  )
}
