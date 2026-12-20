import { describe, expect, it } from 'vitest';
import { createLogger, redactSecrets } from '../src/config/logger.js';

const SYNTHETIC_KEY = ['AI', 'za', 'SyTestSyntheticFixture0001'].join('');

describe('secret-redacting logger', () => {
  it('redacts sensitive headers, env keys, and nested fields', () => {
    const input = {
      GEMINI_API_KEY: 'secret-env-val',
      headers: {
        'x-goog-api-key': SYNTHETIC_KEY,
        authorization: 'Bearer top-secret-jwt-value',
      },
      nested: [{ apiKey: 'abc', password: 'pw', token: 'tok', safe: 'ok' }],
    };

    const redacted = redactSecrets(input) as Record<string, unknown>;
    const serialized = JSON.stringify(redacted);
    expect(redacted.GEMINI_API_KEY).toBe('[REDACTED]');
    expect(serialized).not.toContain('secret-env-val');
    expect(serialized).not.toContain(SYNTHETIC_KEY);
    expect(serialized).not.toContain('top-secret-jwt-value');
    expect(serialized).not.toContain('"pw"');
    expect(serialized).toContain('"safe":"ok"');
  });

  it('redacts inline key patterns and handles circular references safely', () => {
    const circular: Record<string, unknown> = {
      note: `Upstream failed using ${SYNTHETIC_KEY} on ?key=raw-query-secret`,
    };
    circular.self = circular;

    const redacted = redactSecrets(circular) as Record<string, unknown>;
    expect(redacted.note).toBe('Upstream failed using [REDACTED] on ?key=[REDACTED]');
    expect(redacted.self).toBe('[Circular]');
  });

  it('emits structured JSON logs with redacted message and Error cause', () => {
    const lines: string[] = [];
    const logger = createLogger((line) => lines.push(line));
    const secretErr = new Error(`Failed with ${SYNTHETIC_KEY}`);

    logger.info('Boot check', { safeField: 42 });
    logger.warn(`Header auth Bearer secret-bearer-123`);
    logger.error('Upstream failure', { cause: secretErr, apiKey: SYNTHETIC_KEY });

    expect(lines).toHaveLength(3);
    const parsedErr = JSON.parse(lines[2] ?? '{}') as {
      level: string;
      message: string;
      meta: { apiKey: string; cause: { message: string } };
    };
    expect(parsedErr.level).toBe('error');
    expect(parsedErr.meta.apiKey).toBe('[REDACTED]');
    expect(parsedErr.meta.cause.message).toBe('Failed with [REDACTED]');
    expect(lines.join('\n')).not.toContain(SYNTHETIC_KEY);
    expect(lines.join('\n')).not.toContain('secret-bearer-123');
  });
});
