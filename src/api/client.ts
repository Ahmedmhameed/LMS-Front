import { emitUnauthorized } from '../lib/authEvents';
import { normalizeApiError, type NormalizedApiError } from '../lib/apiError';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface CallApiOptions {
  body?: unknown;
  token?: string | null;
  skipUnauthorizedEvent?: boolean;
}

export interface ApiMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  [key: string]: unknown;
}

export type ApiErrors = Record<string, string[]>;

export interface CallApiResponse {
  status: number | null;
  /** Decoded JSON body, or null for empty responses (204, empty 201 {}). */
  data: unknown | null;
  /** "message" field from the envelope, when present. */
  message: string | null;
  /** "meta" field from the envelope (pagination), when present. */
  meta: ApiMeta | null;
  /** "errors" field (field -> messages[]), typically on 422. */
  errors: ApiErrors | null;
  /** Access token returned by auth endpoints (top-level "token" in the envelope). */
  token: string | null;
  error: string | null;
  normalizedError: NormalizedApiError | null;
  durationMs: number;
  /** True for empty-but-successful bodies (204 No Content, {"} }). */
  empty: boolean;
}

function getApiUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
  return `${baseUrl}${path}`;
}

export function fetchApiDownload(path: string, token: string | null): Promise<Response> {
  return fetch(getApiUrl(path), {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function callApi(
  method: HttpMethod,
  path: string,
  options: CallApiOptions = {}
): Promise<CallApiResponse> {
  const { body, token, skipUnauthorizedEvent } = options;
  const url = getApiUrl(path);

  const headers: HeadersInit = {
    'Accept': 'application/json',
  };

  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions: RequestInit = {
    method,
    headers,
  };

  if (body !== undefined) {
    if (body instanceof FormData) {
      fetchOptions.body = body;
    } else {
      fetchOptions.body = JSON.stringify(body);
    }
  }

  const startTime = performance.now();

  try {
    const response = await fetch(url, fetchOptions);
    const durationMs = Math.round(performance.now() - startTime);
    const status = response.status;

    // 204 No Content (and any status with an empty body) must NOT be JSON-parsed.
    let data: unknown = null;
    let message: string | null = null;
    let meta: ApiMeta | null = null;
    let errors: ApiErrors | null = null;
    let token: string | null = null;
    let error: string | null = null;
    let empty = false;

    const text = await response.text();
    if (text.trim() === '') {
      empty = true;
    } else {
      try {
        const parsed = JSON.parse(text) as Record<string, unknown>;
        const { data: envelopeData, message: envMessage, meta: envMeta, errors: envErrors, token: envToken, ...rest } = parsed;

        if ('data' in parsed) {
          data = envelopeData ?? null;
        } else {
          // No envelope: surface the whole body as data (e.g. empty {} on enroll 201).
          data = rest;
        }

        if (typeof envMessage === 'string') message = envMessage;
        if (envMeta && typeof envMeta === 'object') meta = envMeta as ApiMeta;
        if (envErrors && typeof envErrors === 'object') errors = envErrors as ApiErrors;
        if (typeof envToken === 'string') token = envToken;
      } catch {
        // Non-JSON body: keep data null, surface raw text as the error for non-2xx.
        if (!response.ok) {
          error = text;
        }
      }
    }

    if (!response.ok) {
      const isAuthEndpoint = path.includes('/auth/login') || path.includes('/auth/register');
      if (status === 401 && !isAuthEndpoint && !skipUnauthorizedEvent) {
        emitUnauthorized();
      }

      if (status === 429) {
        error = message ?? 'Rate limit exceeded. Too many requests (429).';
      } else if (errors) {
        error = 'Validation failed.';
      } else if (message) {
        error = message;
      } else if (!error) {
        error = `HTTP Error ${status}: ${response.statusText}`;
      }
    }

    const normalizedError = response.ok
      ? null
      : normalizeApiError(status, null, error, errors);

    return {
      status,
      data,
      message,
      meta,
      errors,
      token,
      error: response.ok ? null : error,
      normalizedError,
      durationMs,
      empty,
    };
  } catch (err: unknown) {
    const durationMs = Math.round(performance.now() - startTime);
    // Network errors (server not running, CORS issues, etc.)
    const errorMessage = err instanceof Error ? err.message : 'Network error (is the server running?)';
    const normalizedError = normalizeApiError(null, err, errorMessage, null);

    return {
      status: null,
      data: null,
      message: null,
      meta: null,
      errors: null,
      token: null,
      error: errorMessage,
      normalizedError,
      durationMs,
      empty: false,
    };
  }
}

