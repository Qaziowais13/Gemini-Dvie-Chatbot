import type { ApiErrorCode, ApiErrorPayload } from '@gemini-clone/shared';

export class ClientApiError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly retryable: boolean;

  public constructor(status: number, code: ApiErrorCode, message: string, retryable: boolean) {
    super(message);
    this.name = 'ClientApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

function isErrorPayload(value: unknown): value is ApiErrorPayload {
  if (typeof value !== 'object' || value === null || !('error' in value)) return false;
  const err = (value as { error?: unknown }).error;
  if (typeof err !== 'object' || err === null) return false;
  const rec = err as Record<string, unknown>;
  return (
    typeof rec.code === 'string' &&
    typeof rec.message === 'string' &&
    typeof rec.retryable === 'boolean'
  );
}

export function parseApiErrorPayload(raw: unknown, status: number): ClientApiError {
  if (isErrorPayload(raw)) {
    return new ClientApiError(status, raw.error.code, raw.error.message, raw.error.retryable);
  }
  const retryable = status === 429 || status >= 500;
  const code: ApiErrorCode = status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR';
  return new ClientApiError(status, code, 'Request failed. Please try again.', retryable);
}

export async function apiFetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(url, {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) },
  });

  if (!response.ok) {
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    throw parseApiErrorPayload(body, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
