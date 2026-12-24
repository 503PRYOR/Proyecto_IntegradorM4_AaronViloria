import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskForm } from './TaskForm'

describe('TaskForm', () => {
  it('rejects an empty task without calling the save handler', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<() => Promise<void>>()

    render(<TaskForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Escribe una tarea')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('trims and submits a task, then clears the input', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(_task: { title: string; description: string }) => Promise<void>>()
      .mockResolvedValue()

    render(<TaskForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText('Título'), '  Comprar pan  ')
    await user.type(screen.getByLabelText('Descripción (opcional)'), ' Para el desayuno ')
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Comprar pan',
      description: 'Para el desayuno',
    })
    expect(screen.getByLabelText('Título')).toHaveValue('')
    expect(screen.getByLabelText('Descripción (opcional)')).toHaveValue('')
  })

  it('allows a task without a description', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(_task: { title: string; description: string }) => Promise<void>>()
      .mockResolvedValue()

    render(<TaskForm onSubmit={onSubmit} />)
    await user.type(screen.getByLabelText('Título'), 'Leer')
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Leer', description: '' })
  })
})
