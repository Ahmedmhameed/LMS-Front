import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AddLessonDialog } from '../../src/components/module-section/AddLessonDialog'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'

const API_BASE = 'http://127.0.0.1:8000/api/v1'

describe('AddLessonDialog', () => {
  const mockOnOpenChange = vi.fn()
  const mockOnSuccess = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly when opened', () => {
    render(
      <AddLessonDialog 
        moduleId={1} 
        onOpenChange={mockOnOpenChange} 
        token="test-token" 
        onSuccess={mockOnSuccess} 
      />
    )
    
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/Lesson Title/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Save Lesson/i })).toBeInTheDocument()
  })

  it('submits form successfully and calls onSuccess', async () => {
    let capturedBody: Record<string, unknown> | null = null
    server.use(
      http.post(`${API_BASE}/modules/1/lessons`, async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ data: { id: 10, title: 'New Lesson' } })
      })
    )

    render(
      <AddLessonDialog 
        moduleId={1} 
        onOpenChange={mockOnOpenChange} 
        token="test-token" 
        onSuccess={mockOnSuccess} 
      />
    )

    fireEvent.change(screen.getByLabelText(/Lesson Title/i), { target: { value: 'New Test Lesson' } })
    fireEvent.click(screen.getByRole('button', { name: /Save Lesson/i }))

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled()
    })
    
    expect(mockOnOpenChange).toHaveBeenCalledWith(false)
    expect(capturedBody).toMatchObject({
      title: 'New Test Lesson',
      status: 'published',
      type: 'text'
    })
  })

  it('displays error on failed submission', async () => {
    server.use(
      http.post(`${API_BASE}/modules/1/lessons`, () => {
        return HttpResponse.json({ message: 'Title is already taken.' }, { status: 422 })
      })
    )

    render(
      <AddLessonDialog 
        moduleId={1} 
        onOpenChange={mockOnOpenChange} 
        token="test-token" 
        onSuccess={mockOnSuccess} 
      />
    )

    fireEvent.change(screen.getByLabelText(/Lesson Title/i), { target: { value: 'Duplicate Lesson' } })
    fireEvent.click(screen.getByRole('button', { name: /Save Lesson/i }))

    await waitFor(() => {
      // The API client fallback error for 422 with no fieldErrors might just be the message
      // Actually callApi normalizes 422 to response.error = "The given data was invalid" or field errors.
      // Wait, let's just see if an error message appears in the dialog.
      // The dialog does `setError(res.error)` where res.error is from callApi.
      // callApi sets `error: normalizedError.message` if not null.
    })
    
    // We expect the dialog to show some error text.
    expect(await screen.findByText(/Title is already taken/i)).toBeInTheDocument()
    expect(mockOnSuccess).not.toHaveBeenCalled()
  })
})
