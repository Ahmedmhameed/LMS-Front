import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '../mocks/server'
import { callApi } from '../../src/api/client'
import * as authEvents from '../../src/lib/authEvents'

const API_BASE = 'http://127.0.0.1:8000/api/v1' // Matches default in client.ts

describe('API Client (callApi)', () => {
  beforeEach(() => {
    // Spy on authEvents for the 401 test
    vi.spyOn(authEvents, 'emitUnauthorized').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('handles a successful 200 response with data envelope', async () => {
    server.use(
      http.get(`${API_BASE}/test-success`, () => {
        return HttpResponse.json({
          data: { id: 1, title: 'Test' },
          message: 'Success'
        })
      })
    )

    const response = await callApi('GET', '/test-success')
    
    expect(response.status).toBe(200)
    expect(response.data).toEqual({ id: 1, title: 'Test' })
    expect(response.message).toBe('Success')
    expect(response.normalizedError).toBeNull()
  })

  it('dispatches unauthorized event on 401 and returns normalized error', async () => {
    server.use(
      http.get(`${API_BASE}/test-401`, () => {
        return HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 })
      })
    )

    const response = await callApi('GET', '/test-401')
    
    expect(response.status).toBe(401)
    expect(response.normalizedError?.message).toBe('Your session has expired. Please sign in again.')
    expect(authEvents.emitUnauthorized).toHaveBeenCalled()
  })

  it('normalizes 422 validation errors correctly', async () => {
    server.use(
      http.post(`${API_BASE}/test-422`, () => {
        return HttpResponse.json({
          message: 'The given data was invalid.',
          errors: {
            title: ['The title field is required.'],
            content: ['The content must be at least 10 characters.']
          }
        }, { status: 422 })
      })
    )

    const response = await callApi('POST', '/test-422', { body: {} })
    
    expect(response.status).toBe(422)
    expect(response.errors).toEqual({
      title: ['The title field is required.'],
      content: ['The content must be at least 10 characters.']
    })
    
    // Check normalization
    expect(response.normalizedError?.fieldErrors?.title[0]).toBe('The title field is required.')
    expect(response.normalizedError?.fieldErrors?.content[0]).toBe('The content must be at least 10 characters.')
  })

  it('gracefully handles 500 server errors', async () => {
    server.use(
      http.get(`${API_BASE}/test-500`, () => {
        return HttpResponse.json({ message: 'Server Error' }, { status: 500 })
      })
    )

    const response = await callApi('GET', '/test-500')
    
    expect(response.status).toBe(500)
    expect(response.normalizedError?.message).toBe('Service temporarily unavailable. Please try again later.')
  })

  it('handles network failure (fetch throws)', async () => {
    server.use(
      http.get(`${API_BASE}/test-network-error`, () => {
        return HttpResponse.error()
      })
    )

    const response = await callApi('GET', '/test-network-error')
    
    expect(response.status).toBeNull()
    expect(response.normalizedError?.message).toContain('Unable to reach the server')
  })
})
