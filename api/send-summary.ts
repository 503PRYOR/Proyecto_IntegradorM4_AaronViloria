import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import type { IncomingMessage, ServerResponse } from 'node:http'

interface VercelRequest extends IncomingMessage {
  body: unknown
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse
  json: (body: { error?: string; message?: string }) => VercelResponse
}

interface SummaryTask {
  title: string
  description: string
  completed: boolean
}

interface SummaryPayload {
  tasks: SummaryTask[]
}

function getAdminAuth() {
  const serviceAccountValue = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!serviceAccountValue) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT no está configurada.')
  }

  const existingApp = getApps().find((app) => app.name === 'email-summary')
  if (existingApp) {
    return getAuth(existingApp)
  }

  const parsed: unknown = JSON.parse(serviceAccountValue)
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('project_id' in parsed) ||
    !('client_email' in parsed) ||
    !('private_key' in parsed) ||
    typeof parsed.project_id !== 'string' ||
    typeof parsed.client_email !== 'string' ||
    typeof parsed.private_key !== 'string'
  ) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT no tiene un formato válido.')
  }

  const app = initializeApp(
    {
      credential: cert({
        projectId: parsed.project_id,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key,
      }),
    },
    'email-summary',
  )
  return getAuth(app)
}

function isSummaryPayload(value: unknown): value is SummaryPayload {
  if (typeof value !== 'object' || value === null || !('tasks' in value)) {
    return false
  }

  const tasks: unknown = value.tasks
  return (
    Array.isArray(tasks) &&
    tasks.length > 0 &&
    tasks.length <= 100 &&
    tasks.every(
      (task) =>
        typeof task === 'object' &&
        task !== null &&
        'title' in task &&
        'description' in task &&
        'completed' in task &&
        typeof task.title === 'string' &&
        task.title.trim().length > 0 &&
        task.title.length <= 200 &&
        typeof task.description === 'string' &&
        task.description.length <= 1000 &&
        typeof task.completed === 'boolean',
    )
  )
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método no permitido.' })
  }

  const authorization = req.headers.authorization
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : ''
  if (!token) {
    return res.status(401).json({ error: 'Debes iniciar sesión para enviar el resumen.' })
  }

  if (!isSummaryPayload(req.body)) {
    return res.status(400).json({
      error: 'El resumen debe incluir entre 1 y 100 tareas válidas.',
    })
  }

  const region = process.env.AWS_REGION
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
  const fromEmail = process.env.SES_FROM_EMAIL
  if (!region || !accessKeyId || !secretAccessKey || !fromEmail) {
    return res.status(500).json({ error: 'El servicio de email no está configurado.' })
  }

  try {
    const user = await getAdminAuth().verifyIdToken(token)
    if (!user.email) {
      return res.status(403).json({ error: 'La cuenta no tiene un correo asociado.' })
    }

    const tasks = req.body.tasks as SummaryTask[]
    const completed = tasks.filter((task) => task.completed).length
    const lines = tasks.map((task) => {
      const description = task.description.trim()
      return `${task.completed ? '[x]' : '[ ]'} ${task.title.trim()}${
        description ? `\n   ${description}` : ''
      }`
    })
    const ses = new SESClient({
      region,
      credentials: { accessKeyId, secretAccessKey },
    })

    await ses.send(
      new SendEmailCommand({
        Source: fromEmail,
        Destination: { ToAddresses: [user.email] },
        Message: {
          Subject: { Data: 'Tu resumen de tareas', Charset: 'UTF-8' },
          Body: {
            Text: {
              Data: `Completadas: ${completed} de ${tasks.length}\n\n${lines.join('\n')}`,
              Charset: 'UTF-8',
            },
          },
        },
      }),
    )

    return res.status(200).json({ message: 'El resumen se envió a tu correo.' })
  } catch (error) {
    const errorCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined
    if (typeof errorCode === 'string' && errorCode.startsWith('auth/')) {
      return res.status(401).json({ error: 'La sesión expiró. Inicia sesión de nuevo.' })
    }

    console.error('No se pudo enviar el resumen de tareas:', error)
    return res.status(500).json({ error: 'No se pudo enviar el email. Inténtalo más tarde.' })
  }
}
