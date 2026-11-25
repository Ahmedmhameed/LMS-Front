import { http, HttpResponse } from 'msw'

export const API_BASE = 'http://127.0.0.1:8000/api/v1'

export const handlers = [
  // Authentication check
  http.get(`${API_BASE}/auth/user`, () => {
    return HttpResponse.json({
      data: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'student'
      }
    })
  })
]
