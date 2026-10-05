import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StudentCourses } from '../../src/pages/student/StudentCourses'
import { server } from '../mocks/server'
import { http, HttpResponse } from 'msw'

vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 2, name: 'Student', role: 'student', email: 'student@test.com' },
    token: 'test-token',
    login: vi.fn(),
    logout: vi.fn(),
    isLoading: false,
  })
}))

const API_BASE = 'http://127.0.0.1:8000/api/v1'

const mockEnrolledCourses = [
  {
    id: 1,
    name: 'Enrolled Course',
    description: 'Desc',
    ai_grading_mode: 'auto_release',
    teacher_id: 1,
    students_count: 5,
    topics_count: 2,
    assignments_count: 1,
    visibility: 'public',
    enrollment_mode: 'auto_accept',
    user_enrollment_status: 'active',
    created_at: '',
    updated_at: ''
  }
];

const mockCatalogCourses = [
  {
    id: 2,
    name: 'Auto Accept Course',
    description: 'Auto',
    ai_grading_mode: 'auto_release',
    teacher_id: 1,
    students_count: 0,
    topics_count: 0,
    assignments_count: 0,
    visibility: 'public',
    enrollment_mode: 'auto_accept',
    user_enrollment_status: null,
    created_at: '',
    updated_at: ''
  },
  {
    id: 3,
    name: 'Approval Course',
    description: 'Approval',
    ai_grading_mode: 'auto_release',
    teacher_id: 1,
    students_count: 0,
    topics_count: 0,
    assignments_count: 0,
    visibility: 'public',
    enrollment_mode: 'approval_required',
    user_enrollment_status: null,
    created_at: '',
    updated_at: ''
  },
  {
    id: 4,
    name: 'Code Course',
    description: 'Code',
    ai_grading_mode: 'auto_release',
    teacher_id: 1,
    students_count: 0,
    topics_count: 0,
    assignments_count: 0,
    visibility: 'public',
    enrollment_mode: 'code_only',
    user_enrollment_status: null,
    created_at: '',
    updated_at: ''
  },
  {
    id: 5,
    name: 'Pending Course',
    description: 'Pending',
    ai_grading_mode: 'auto_release',
    teacher_id: 1,
    students_count: 0,
    topics_count: 0,
    assignments_count: 0,
    visibility: 'public',
    enrollment_mode: 'approval_required',
    user_enrollment_status: 'pending',
    created_at: '',
    updated_at: ''
  }
];

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe('StudentCourseDiscovery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    queryClient.clear()
    
    server.use(
      http.get(`${API_BASE}/student/courses`, () => {
        return HttpResponse.json({ data: mockEnrolledCourses })
      }),
      http.get(`${API_BASE}/courses`, () => {
        return HttpResponse.json({ data: mockCatalogCourses })
      })
    )
  })

  const renderComponent = () => render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <StudentCourses />
      </MemoryRouter>
    </QueryClientProvider>
  )

  it('renders my courses by default', async () => {
    renderComponent()
    
    expect(await screen.findByText('Enrolled Course')).toBeInTheDocument()
    expect(screen.queryByText('Auto Accept Course')).not.toBeInTheDocument()
  })

  it('switches to discover courses tab and displays public catalog', async () => {
    renderComponent()
    
    const discoverTab = screen.getByRole('button', { name: /Discover Courses/i })
    fireEvent.click(discoverTab)
    
    expect(await screen.findByText('Auto Accept Course')).toBeInTheDocument()
    expect(screen.getByText('Approval Course')).toBeInTheDocument()
  })

  it('handles auto-accept join flow', async () => {
    let joinCalled = false;
    server.use(
      http.post(`${API_BASE}/courses/2/join`, () => {
        joinCalled = true;
        return HttpResponse.json({ data: {}, message: 'Joined automatically.' })
      })
    )

    renderComponent()
    
    fireEvent.click(screen.getByRole('button', { name: /Discover Courses/i }))
    
    const joinBtn = await screen.findByRole('button', { name: 'Join Course' })
    fireEvent.click(joinBtn)
    
    await waitFor(() => {
      expect(joinCalled).toBe(true)
    })
  })

  it('handles approval-required join flow', async () => {
    let joinCalled = false;
    server.use(
      http.post(`${API_BASE}/courses/3/join`, () => {
        joinCalled = true;
        return HttpResponse.json({ data: {}, message: 'Enrollment request submitted.' })
      })
    )

    renderComponent()
    
    fireEvent.click(screen.getByRole('button', { name: /Discover Courses/i }))
    
    const requestBtn = await screen.findByRole('button', { name: 'Request Enrollment' })
    fireEvent.click(requestBtn)
    
    await waitFor(() => {
      expect(joinCalled).toBe(true)
    })
  })

  it('shows code-only course with Join with Code button', async () => {
    renderComponent()
    
    fireEvent.click(screen.getByRole('button', { name: /Discover Courses/i }))
    
    const codeBtn = await screen.findByRole('button', { name: 'Join with Code' })
    expect(codeBtn).toBeInTheDocument()
    
    // clicking it should open the modal
    fireEvent.click(codeBtn)
    expect(await screen.findByRole('heading', { name: /Self-Enroll with Course Code/i })).toBeInTheDocument()
  })

  it('renders pending membership state', async () => {
    renderComponent()
    
    fireEvent.click(screen.getByRole('button', { name: /Discover Courses/i }))
    
    expect(await screen.findByText('Pending Approval')).toBeInTheDocument()
  })
})
