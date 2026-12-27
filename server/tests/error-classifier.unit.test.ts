import { MulterError } from 'multer';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppError } from '../src/errors/app-error.js';
import { classifyError } from '../src/errors/error-classifier.js';

const SYNTHETIC_KEY = ['AI', 'za', 'SyClassifierFixture0002'].join('');

describe('error classifier', () => {
  it('preserves AppError and maps ZodError and MulterError cleanly', () => {
    const appRes = classifyError(new AppError(409, 'CONFLICT', 'Stream active.', false));
    expect(appRes.httpStatus).toBe(409);
    expect(appRes.payload.error.code).toBe('CONFLICT');

    const parsed = z.object({ port: z.number() }).safeParse({ port: 'bad' });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const zodRes = classifyError(parsed.error);
      expect(zodRes.httpStatus).toBe(400);
      expect(zodRes.payload.error).toMatchObject({ code: 'VALIDATION_ERROR', retryable: false });
    }

    const multerSize = classifyError(new MulterError('LIMIT_FILE_SIZE'));
    const multerCount = classifyError(new MulterError('LIMIT_FILE_COUNT'));
    expect(multerSize.httpStatus).toBe(413);
    expect(multerSize.payload.error).toMatchObject({ code: 'FILE_TOO_LARGE', retryable: false });
    expect(multerCount.httpStatus).toBe(413);
  });

  it('classifies upstream 401/403, 404, 422 safety, 429, 504 timeout, and 502/503', () => {
    const auth401 = classifyError({ status: 401, message: `Invalid key ${SYNTHETIC_KEY}` });
    const auth403 = classifyError({ status: 403, message: 'PERMISSION_DENIED' });
    expect(auth401.httpStatus).toBe(401);
    expect(auth401.payload.error).toMatchObject({ code: 'AUTH_ERROR', retryable: false });
    expect(JSON.stringify(auth401.payload)).not.toContain(SYNTHETIC_KEY);
    expect(auth403.httpStatus).toBe(401);

    const notFound404 = classifyError({
      status: 404,
      message: 'models/gemini-2.5-flash not found',
    });
    expect(notFound404.httpStatus).toBe(404);
    expect(notFound404.payload.error).toMatchObject({
      code: 'MODEL_UNAVAILABLE',
      retryable: false,
    });

    const safety = classifyError({ finishReason: 'SAFETY' });
    expect(safety.httpStatus).toBe(422);
    expect(safety.payload.error).toMatchObject({ code: 'SAFETY_BLOCKED', retryable: false });

    const rate429 = classifyError({ status: 429, message: 'RESOURCE_EXHAUSTED' });
    expect(rate429.httpStatus).toBe(429);
    expect(rate429.payload.error).toMatchObject({ code: 'RATE_LIMITED', retryable: true });

    const abortErr = Object.assign(new Error('aborted'), { name: 'AbortError' });
    const etimedout = Object.assign(new Error('socket fail'), { code: 'ETIMEDOUT' });
    expect(classifyError(abortErr).httpStatus).toBe(504);
    expect(classifyError(etimedout).payload.error).toMatchObject({
      code: 'UPSTREAM_TIMEOUT',
      retryable: true,
    });

    const upstream503 = classifyError({ status: 503, message: 'Service Unavailable' });
    expect(upstream503.httpStatus).toBe(502);
    expect(upstream503.payload.error).toMatchObject({ code: 'UPSTREAM_ERROR', retryable: true });

    const sdk503 = classifyError(
      new Error('got status: 503 Service Unavailable. {"status":"UNAVAILABLE"}'),
    );
    expect(sdk503.httpStatus).toBe(502);
    expect(sdk503.payload.error).toMatchObject({ code: 'UPSTREAM_ERROR', retryable: true });
  });

  it('sanitizes unknown errors to 500 INTERNAL_ERROR with zero leaks', () => {
    const err = new Error(`Crash at C:\\Users\\secret\\db.ts with ${SYNTHETIC_KEY}`);
    const result = classifyError(err);
    const body = JSON.stringify(result.payload);
    expect(result.httpStatus).toBe(500);
    expect(result.payload.error).toMatchObject({ code: 'INTERNAL_ERROR', retryable: false });
    expect(body).not.toContain(SYNTHETIC_KEY);
    expect(body).not.toContain('C:\\Users');
    expect(body).not.toContain('at ');
    expect(body).not.toContain('stack');
  });
});
