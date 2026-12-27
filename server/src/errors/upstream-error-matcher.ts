import type { ApiErrorCode } from '@gemini-clone/shared';

export interface UpstreamMatch {
  readonly httpStatus: number;
  readonly code: ApiErrorCode;
  readonly message: string;
  readonly retryable: boolean;
}

interface ErrorLikeRecord {
  readonly name?: unknown;
  readonly message?: unknown;
  readonly status?: unknown;
  readonly statusCode?: unknown;
  readonly code?: unknown;
  readonly finishReason?: unknown;
}

const TIMEOUT_NAMES = new Set(['ABORTERROR', 'TIMEOUTERROR']);
const TIMEOUT_CODES = new Set(['ETIMEDOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT']);

function readStatus(rec: ErrorLikeRecord): number | null {
  if (typeof rec.status === 'number') return rec.status;
  if (typeof rec.statusCode === 'number') return rec.statusCode;
  return typeof rec.code === 'number' ? rec.code : null;
}

function upper(value: unknown): string {
  return typeof value === 'string' ? value.toUpperCase() : '';
}

function hit(
  httpStatus: number,
  code: ApiErrorCode,
  message: string,
  retryable: boolean,
): UpstreamMatch {
  return { httpStatus, code, message, retryable };
}

export function matchUpstreamError(err: unknown): UpstreamMatch | null {
  const rec: ErrorLikeRecord =
    typeof err === 'object' && err !== null ? (err as ErrorLikeRecord) : {};
  const status = readStatus(rec);
  const name = upper(rec.name);
  const codeText = upper(rec.code);
  const msgText = upper(rec.message);
  const text = `${codeText} ${msgText}`;
  const finish = upper(rec.finishReason);

  const isTimeout =
    status === 504 ||
    TIMEOUT_NAMES.has(name) ||
    TIMEOUT_CODES.has(codeText) ||
    /TIMED OUT|TIMEOUT/.test(msgText);
  if (isTimeout) {
    return hit(504, 'UPSTREAM_TIMEOUT', 'Upstream AI service timed out. Please try again.', true);
  }
  if (status === 401 || status === 403 || /UNAUTHENTICATED|PERMISSION_DENIED/.test(text)) {
    return hit(401, 'AUTH_ERROR', 'AI provider authentication failed. Check server config.', false);
  }
  if (status === 404 || codeText === 'NOT_FOUND') {
    return hit(404, 'MODEL_UNAVAILABLE', 'Requested AI model is currently unavailable.', false);
  }
  if (status === 422 || finish === 'SAFETY' || /SAFETY_BLOCKED|PROHIBITED_CONTENT/.test(text)) {
    return hit(422, 'SAFETY_BLOCKED', 'Response was blocked by safety filters.', false);
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|RATE_LIMIT/.test(text)) {
    return hit(429, 'RATE_LIMITED', 'Gemini API rate limit exceeded. Please retry shortly.', true);
  }
  if (status === 502 || status === 503 || /UNAVAILABLE|503 SERVICE UNAVAILABLE/.test(text)) {
    return hit(502, 'UPSTREAM_ERROR', 'Upstream AI service is temporarily unavailable.', true);
  }
  return null;
}
