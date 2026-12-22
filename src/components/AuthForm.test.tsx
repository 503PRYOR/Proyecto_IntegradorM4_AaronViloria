import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthForm } from './AuthForm'

const { signInWithEmail } = vi.hoisted(() => ({
  signInWithEmail: vi.fn(),
}))

vi.mock('../services/authService', () => ({
  registerWithEmail: vi.fn(),
  signInWithEmail,
}))

vi.mock('../context/useAuth', () => ({
  useAuth: () => ({ user: null, status: 'ready', setupError: null }),
}))

describe('AuthForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('translates Firebase credential errors into a helpful message', async () => {
    signInWithEmail.mockRejectedValue({ code: 'auth/invalid-credential' })

    render(
      <MemoryRouter>
        <AuthForm mode="login" />
      </MemoryRouter>,
    )
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'ana@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'secret123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El correo o la contraseña no son correctos.',
    )
    expect(signInWithEmail).toHaveBeenCalledWith('ana@example.com', 'secret123')
  })
})
