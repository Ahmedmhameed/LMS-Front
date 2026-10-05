export interface NormalizedApiError {
  message: string;
  status: number | null;
  code?: string;
  fieldErrors?: Record<string, string[]>;
  isNetworkError: boolean;
  isRateLimited: boolean;
  isUnauthorized: boolean;
  isForbidden: boolean;
  isNotFound: boolean;
  isServerError: boolean;
  originalError?: unknown;
}

export function normalizeApiError(
  status: number | null,
  rawError: unknown,
  rawMessage?: string | null,
  rawErrors?: Record<string, string[]> | null
): NormalizedApiError {
  const isNetworkError = status === 0 || status === null;
  const isRateLimited = status === 429;
  const isUnauthorized = status === 401;
  const isForbidden = status === 403;
  const isNotFound = status === 404;
  const isServerError = status !== null && status >= 500;

  let message = rawMessage || 'An unexpected system error occurred.';
  
  if (isNetworkError) {
    message = 'Unable to reach the server. Please check your internet connection.';
  } else if (isRateLimited) {
    message = 'Too many requests. Please wait a moment before trying again.';
  } else if (isUnauthorized) {
    message = 'Your session has expired. Please sign in again.';
  } else if (isForbidden) {
    message = 'Access denied. You do not have permission to access this resource.';
  } else if (isNotFound) {
    message = 'The requested resource was not found.';
  } else if (isServerError) {
    message = 'Service temporarily unavailable. Please try again later.';
  }

  return {
    message,
    status,
    fieldErrors: rawErrors || undefined,
    isNetworkError,
    isRateLimited,
    isUnauthorized,
    isForbidden,
    isNotFound,
    isServerError,
    originalError: rawError,
  };
}

export function reportError(error: unknown, context?: Record<string, unknown>): void {
  // Defensive logger abstraction - ensures error logging never crashes the app
  try {
    const timestamp = new Date().toISOString();
    // Strip sensitive keys if present
    const safeContext = { ...context };
    delete safeContext.token;
    delete safeContext.password;
    delete safeContext.authorization;

    console.error(`[ErrorLogger ${timestamp}]`, {
      error,
      context: safeContext,
    });
  } catch {
    // Silent fallback to standard console call
    console.error('[ErrorLogger Fallback]', error);
  }
}
