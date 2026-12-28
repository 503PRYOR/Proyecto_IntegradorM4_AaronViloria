import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthForm } from './AuthForm'

const { signInWithEmail, sendPasswordReset } = vi.hoisted(() => ({
  signInWithEmail: vi.fn(),
  sendPasswordReset: vi.fn(),
}))

vi.mock('../services/authService', () => ({
  registerWithEmail: vi.fn(),
  signInWithEmail,
  sendPasswordReset,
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

  it('lets the user toggle password visibility', () => {
    render(
      <MemoryRouter>
        <AuthForm mode="login" />
      </MemoryRouter>,
    )

    const password = screen.getByLabelText('Contraseña')
    expect(password).toHaveAttribute('type', 'password')

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(password).toHaveAttribute('type', 'text')

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(password).toHaveAttribute('type', 'password')
  })

  it('sends a password reset email without revealing whether the account exists', async () => {
    sendPasswordReset.mockResolvedValue(undefined)

    render(
      <MemoryRouter>
        <AuthForm mode="login" />
      </MemoryRouter>,
    )
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'ana@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: '¿Olvidaste tu contraseña?' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enviar enlace de recuperación' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Si existe una cuenta asociada a ese correo, recibirás un enlace para restablecer la contraseña.',
    )
    expect(sendPasswordReset).toHaveBeenCalledWith('ana@example.com')
  })
})
