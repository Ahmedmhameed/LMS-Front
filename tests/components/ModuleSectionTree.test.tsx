import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ModuleSectionTree } from '../../src/components/ModuleSectionTree'
import { ConfirmDialogProvider } from '../../src/hooks/useConfirm'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'

const API_BASE = 'http://127.0.0.1:8000/api/v1'

const mockModules = [
  {
    id: 1,
    course_id: 10,
    title: 'Test Module',
    description: 'Desc',
    order: 1,
    status: 'published' as const,
    is_visible: true,
    lessons: [],
    resources: [],
    created_at: '',
    updated_at: ''
  }
]

describe('ModuleSectionTree Destructive Actions', () => {
  const mockOnRefresh = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  const renderComponent = () => render(
    <MemoryRouter>
      <ConfirmDialogProvider>
        <ModuleSectionTree 
          courseId={10} 
          modules={mockModules} 
          isTeacher={true} 
          token="test-token" 
          onRefresh={mockOnRefresh} 
        />
      </ConfirmDialogProvider>
    </MemoryRouter>
  )

  it('blocks module deletion if not confirmed', async () => {
    renderComponent()

    const deleteBtn = screen.getByRole('button', { name: /Delete Module/i })
    fireEvent.click(deleteBtn)

    // Wait for dialog
    const cancelBtn = await screen.findByRole('button', { name: /Cancel/i })
    fireEvent.click(cancelBtn)

    // Dialog should close, onRefresh should not be called
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(mockOnRefresh).not.toHaveBeenCalled()
  })

  it('deletes module when confirmed', async () => {
    let deleteCalled = false
    server.use(
      http.delete(`${API_BASE}/modules/1`, () => {
        deleteCalled = true
        return HttpResponse.json({ message: 'Deleted' })
      })
    )

    renderComponent()

    const deleteBtn = screen.getByRole('button', { name: /Delete Module/i })
    fireEvent.click(deleteBtn)

    // Wait for dialog
    const confirmBtn = await screen.findByRole('button', { name: 'Delete' })
    fireEvent.click(confirmBtn)

    await waitFor(() => {
      expect(deleteCalled).toBe(true)
      expect(mockOnRefresh).toHaveBeenCalled()
    })
  })
})
