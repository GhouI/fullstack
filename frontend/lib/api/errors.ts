/**
 * Base API error class
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly data?: unknown
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

/**
 * 400 Bad Request - validation or malformed request
 */
export class ValidationError extends ApiError {
  constructor(data?: unknown) {
    super(400, 'Bad Request', data);
    this.name = 'ValidationError';
  }
}

/**
 * 401 Unauthorized - not authenticated
 */
export class UnauthorizedError extends ApiError {
  constructor(data?: unknown) {
    super(401, 'Unauthorized', data);
    this.name = 'UnauthorizedError';
  }
}

/**
 * 404 Not Found - resource doesn't exist
 */
export class NotFoundError extends ApiError {
  constructor(data?: unknown) {
    super(404, 'Not Found', data);
    this.name = 'NotFoundError';
  }
}

/**
 * 409 Conflict - duplicate or constraint violation
 */
export class ConflictError extends ApiError {
  constructor(data?: unknown) {
    super(409, 'Conflict', data);
    this.name = 'ConflictError';
  }
}

/**
 * Network error - fetch failed entirely
 */
export class NetworkError extends Error {
  constructor(message: string = 'Network request failed') {
    super(message);
    this.name = 'NetworkError';
  }
}

/**
 * Type guards for error checking
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function isUnauthorizedError(error: unknown): error is UnauthorizedError {
  return error instanceof UnauthorizedError;
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

export function isConflictError(error: unknown): error is ConflictError {
  return error instanceof ConflictError;
}

export function isNetworkError(error: unknown): error is NetworkError {
  return error instanceof NetworkError;
}
