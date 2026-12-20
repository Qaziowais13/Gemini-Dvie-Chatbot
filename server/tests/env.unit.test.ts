import { describe, expect, it } from 'vitest';
import { ZodError } from 'zod';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { AppError } from '../src/errors/app-error.js';

describe('env config loader', () => {
  it('applies approved default values when env vars are omitted', () => {
    const env = loadEnv({});
    expect(env).toEqual({
      PORT: 8000,
      CLIENT_ORIGIN: 'http://localhost:5173',
      GEMINI_API_KEY: undefined,
      DB_PATH: './data/gemini-clone.sqlite',
      UPLOADS_DIR: './uploads',
      UPSTREAM_TIMEOUT_MS: 30000,
      RATE_LIMIT_WINDOW_MS: 60000,
      RATE_LIMIT_GENERAL_MAX: 120,
      RATE_LIMIT_CHAT_MAX: 15,
    });
  });

  it('parses valid explicit overrides cleanly', () => {
    const env = loadEnv({
      PORT: '9001',
      CLIENT_ORIGIN: 'http://127.0.0.1:4173',
      GEMINI_API_KEY: '  test-placeholder-token  ',
      DB_PATH: './data/test.sqlite',
      UPLOADS_DIR: './tmp-uploads',
      UPSTREAM_TIMEOUT_MS: '15000',
    });
    expect(env.PORT).toBe(9001);
    expect(env.CLIENT_ORIGIN).toBe('http://127.0.0.1:4173');
    expect(env.GEMINI_API_KEY).toBe('test-placeholder-token');
    expect(env.UPSTREAM_TIMEOUT_MS).toBe(15000);
  });

  it('rejects invalid PORT and UPSTREAM_TIMEOUT_MS values', () => {
    expect(() => loadEnv({ PORT: 'not-a-number' })).toThrow(ZodError);
    expect(() => loadEnv({ PORT: '0' })).toThrow(ZodError);
    expect(() => loadEnv({ PORT: '70000' })).toThrow(ZodError);
    expect(() => loadEnv({ UPSTREAM_TIMEOUT_MS: '0' })).toThrow(ZodError);
    expect(() => loadEnv({ UPSTREAM_TIMEOUT_MS: '-500' })).toThrow(ZodError);
  });

  it('enforces GEMINI_API_KEY via requireGeminiApiKey without leaking values', () => {
    const missingEnv = loadEnv({ GEMINI_API_KEY: '   ' });
    expect(() => requireGeminiApiKey(missingEnv)).toThrow(AppError);
    try {
      requireGeminiApiKey(missingEnv);
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      const appErr = err as AppError;
      expect(appErr.httpStatus).toBe(401);
      expect(appErr.code).toBe('AUTH_ERROR');
      expect(appErr.retryable).toBe(false);
    }

    const validEnv = loadEnv({ GEMINI_API_KEY: 'valid-key-fixture' });
    expect(requireGeminiApiKey(validEnv)).toBe('valid-key-fixture');
  });
});
