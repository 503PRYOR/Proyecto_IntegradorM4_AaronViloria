import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Timestamp } from 'firebase/firestore'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../types/task'
import { TaskItem } from './TaskItem'

const task: Task = {
  id: 'task-1',
  userId: 'user-1',
  title: 'Preparar presentación',
  description: 'Revisar las diapositivas',
  completed: false,
  createdAt: new Timestamp(1, 0),
  updatedAt: new Timestamp(1, 0),
}

describe('TaskItem', () => {
  it('displays and saves a task description', async () => {
    const user = userEvent.setup()
    const onUpdate = vi.fn().mockResolvedValue(undefined)
    const onDelete = vi.fn().mockResolvedValue(undefined)

    render(<TaskItem task={task} onUpdate={onUpdate} onDelete={onDelete} />)

    expect(screen.getByText('Revisar las diapositivas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Editar Preparar presentación' }))
    await user.clear(screen.getByLabelText('Descripción (opcional)'))
    await user.type(screen.getByLabelText('Descripción (opcional)'), 'Enviar al equipo')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(onUpdate).toHaveBeenCalledWith('task-1', {
      title: 'Preparar presentación',
      description: 'Enviar al equipo',
      completed: false,
    })
  })
})
