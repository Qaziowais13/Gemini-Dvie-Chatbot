import type { ApiErrorCode, ApiErrorPayload } from '@gemini-clone/shared';
import { MulterError } from 'multer';
import { ZodError } from 'zod';
import { redactString } from '../config/redact.js';
import { AppError } from './app-error.js';
import { matchUpstreamError } from './upstream-error-matcher.js';

export interface ClassifiedError {
  readonly httpStatus: number;
  readonly payload: ApiErrorPayload;
}

function buildResult(
  httpStatus: number,
  code: ApiErrorCode,
  message: string,
  retryable: boolean,
): ClassifiedError {
  return {
    httpStatus,
    payload: { error: { code, message: redactString(message), retryable } },
  };
}

function isMalformedJsonError(err: unknown): boolean {
  if (!(err instanceof SyntaxError)) return false;
  const rec = err as { status?: unknown };
  return rec.status === 400;
}

function isMulterLimitError(err: unknown): boolean {
  if (err instanceof MulterError) return true;
  if (typeof err !== 'object' || err === null) return false;
  const rec = err as { name?: unknown; code?: unknown };
  return rec.name === 'MulterError' && typeof rec.code === 'string';
}

export function classifyError(err: unknown): ClassifiedError {
  if (err instanceof AppError) {
    return buildResult(err.httpStatus, err.code, err.message, err.retryable);
  }
  if (err instanceof ZodError) {
    return buildResult(400, 'VALIDATION_ERROR', 'Invalid request input.', false);
  }
  if (isMalformedJsonError(err)) {
    return buildResult(400, 'BAD_REQUEST', 'Malformed JSON request body.', false);
  }
  if (isMulterLimitError(err)) {
    return buildResult(
      413,
      'FILE_TOO_LARGE',
      'Uploaded attachment exceeds size or file count limits.',
      false,
    );
  }

  const upstream = matchUpstreamError(err);
  if (upstream !== null) {
    return buildResult(upstream.httpStatus, upstream.code, upstream.message, upstream.retryable);
  }

  return buildResult(500, 'INTERNAL_ERROR', 'An unexpected internal server error occurred.', false);
}
