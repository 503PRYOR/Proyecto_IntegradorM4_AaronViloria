import { describe, expect, it } from 'vitest'
import { getAuthErrorMessage, getPasswordResetErrorMessage } from './authError'

describe('getAuthErrorMessage', () => {
  it('uses the same safe message for missing users and invalid credentials', () => {
    const invalidCredential = getAuthErrorMessage({ code: 'auth/invalid-credential' })
    const userNotFound = getAuthErrorMessage({ code: 'auth/user-not-found' })

    expect(userNotFound).toBe(invalidCredential)
    expect(userNotFound).toBe('El correo o la contraseña no son correctos.')
  })

  it('does not expose unknown Firebase error details', () => {
    expect(getAuthErrorMessage({ code: 'auth/unexpected', message: 'Internal detail' })).toBe(
      'No se pudo completar la autenticación. Inténtalo de nuevo.',
    )
  })

  it('does not expose a raw Error message', () => {
    expect(getAuthErrorMessage(new Error('Internal detail'))).toBe(
      'No se pudo completar la autenticación. Inténtalo de nuevo.',
    )
  })

  it('does not disclose whether an account exists during password recovery', () => {
    expect(getPasswordResetErrorMessage({ code: 'auth/user-not-found' })).toBe(
      'No se pudo enviar el correo de recuperación. Inténtalo de nuevo.',
    )
  })

  it('explains invalid email addresses during password recovery', () => {
    expect(getPasswordResetErrorMessage({ code: 'auth/invalid-email' })).toBe(
      'Ingresa un correo electrónico válido.',
    )
  })
})
