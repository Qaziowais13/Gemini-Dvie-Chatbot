import type { ApiErrorCode } from '@gemini-clone/shared';

export class AppError extends Error {
  public readonly httpStatus: number;
  public readonly code: ApiErrorCode;
  public readonly retryable: boolean;

  public constructor(httpStatus: number, code: ApiErrorCode, message: string, retryable = false) {
    super(message);
    this.name = 'AppError';
    this.httpStatus = httpStatus;
    this.code = code;
    this.retryable = retryable;
  }
}

export function badRequestError(
  message: string,
  code: 'BAD_REQUEST' | 'VALIDATION_ERROR' = 'VALIDATION_ERROR',
): AppError {
  return new AppError(400, code, message, false);
}

export function authError(message = 'AI provider authentication is not configured.'): AppError {
  return new AppError(401, 'AUTH_ERROR', message, false);
}

export function notFoundError(message = 'Resource not found.'): AppError {
  return new AppError(404, 'NOT_FOUND', message, false);
}

export function modelUnavailableError(
  message = 'Requested AI model is currently unavailable.',
): AppError {
  return new AppError(404, 'MODEL_UNAVAILABLE', message, false);
}

export function rateLimitError(
  message = 'Gemini API quota or rate limit exceeded. Please retry shortly.',
): AppError {
  return new AppError(429, 'RATE_LIMITED', message, true);
}
