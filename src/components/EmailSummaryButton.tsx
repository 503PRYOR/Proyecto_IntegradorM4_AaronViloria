import { useState } from 'react'
import type { Task } from '../types/task'

interface AuthenticatedUser {
  getIdToken: () => Promise<string>
}

interface EmailSummaryButtonProps {
  user: AuthenticatedUser
  tasks: Array<Pick<Task, 'title' | 'description' | 'completed'>>
}

export function EmailSummaryButton({ user, tasks }: EmailSummaryButtonProps) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function sendSummary() {
    setStatus('sending')
    setMessage('')

    try {
      const token = await user.getIdToken()
      const response = await fetch('/api/send-summary', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tasks: tasks.map(({ title, description, completed }) => ({
            title,
            description: description ?? '',
            completed,
          })),
        }),
      })

      const body: { error?: string; message?: string } = await response.json()
      if (!response.ok) {
        throw new Error(body.error ?? 'No se pudo enviar el resumen.')
      }

      setStatus('success')
      setMessage(body.message ?? 'El resumen se envió a tu correo.')
    } catch (error) {
      setStatus('error')
      setMessage(error instanceof Error ? error.message : 'No se pudo enviar el resumen.')
    }
  }

  return (
    <div>
      <button
        className="button button-secondary"
        type="button"
        onClick={sendSummary}
        disabled={status === 'sending' || tasks.length === 0}
      >
        {status === 'sending' ? 'Enviando resumen...' : 'Enviar resumen por email'}
      </button>
      {message && (
        <p className={`status-line${status === 'error' ? ' notice' : ' notice-success'}`} role="status">
          {message}
        </p>
      )}
    </div>
  )
}
