const authErrorMessages: Record<string, string> = {
  'auth/email-already-in-use': 'Ya existe una cuenta registrada con ese correo.',
  'auth/invalid-email': 'Ingresa un correo electrónico válido.',
  'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
  'auth/user-disabled': 'Esta cuenta fue deshabilitada. Contacta al administrador.',
  'auth/user-not-found': 'El correo o la contraseña no son correctos.',
  'auth/wrong-password': 'El correo o la contraseña no son correctos.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Hubo demasiados intentos. Espera un momento y vuelve a probar.',
  'auth/network-request-failed': 'No se pudo conectar. Revisa tu conexión a internet.',
}

export function getAuthErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return authErrorMessages[error.code] ?? 'No se pudo completar la autenticación. Inténtalo de nuevo.'
  }

  return 'No se pudo completar la autenticación. Inténtalo de nuevo.'
}

export function getPasswordResetErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    if (error.code === 'auth/invalid-email') {
      return 'Ingresa un correo electrónico válido.'
    }
    if (error.code === 'auth/network-request-failed') {
      return 'No se pudo conectar. Revisa tu conexión a internet.'
    }
    if (error.code === 'auth/too-many-requests') {
      return 'Hubo demasiados intentos. Espera un momento y vuelve a probar.'
    }
  }

  return 'No se pudo enviar el correo de recuperación. Inténtalo de nuevo.'
}
