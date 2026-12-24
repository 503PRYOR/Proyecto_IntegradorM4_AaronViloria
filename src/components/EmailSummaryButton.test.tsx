import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EmailSummaryButton } from './EmailSummaryButton'
const user = { getIdToken: vi.fn().mockResolvedValue('test-id-token') }
const tasks = [{
  title: 'Revisar el proyecto',
  description: 'Validar el flujo de tareas',
  completed: false,
}]

describe('EmailSummaryButton', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    user.getIdToken.mockResolvedValue('test-id-token')
  })

  it('shows the serverless error when the email request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'SES no está configurado.' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const userEventInstance = userEvent.setup()

    render(<EmailSummaryButton user={user} tasks={tasks} />)
    await userEventInstance.click(screen.getByRole('button', { name: 'Enviar resumen por email' }))

    expect(await screen.findByRole('status')).toHaveTextContent('SES no está configurado.')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/send-summary',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-id-token' }),
        body: JSON.stringify({
          tasks: [{
            title: 'Revisar el proyecto',
            description: 'Validar el flujo de tareas',
            completed: false,
          }],
        }),
      }),
    )
  })
})
