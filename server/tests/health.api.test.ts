import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';

describe('server foundation API', () => {
  function buildTestApp() {
    const logs: string[] = [];
    const env = loadEnv({ CLIENT_ORIGIN: 'http://localhost:5173' });
    const logger = createLogger((line) => logs.push(line));
    return { app: createApp({ env, logger }), logs };
  }

  it('returns 200 OK with ISO timestamp and helmet headers on GET /api/v1/health', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/v1/health').set('Origin', 'http://localhost:5173');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(Number.isNaN(Date.parse(String(res.body.timestamp)))).toBe(false);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('does not echo disallowed CORS origins', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://evil.example');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).not.toBe('https://evil.example');
  });

  it('returns standardized 404 NOT_FOUND payload on unknown routes', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: {
        code: 'NOT_FOUND',
        message: 'The requested endpoint does not exist.',
        retryable: false,
      },
    });
  });

  it('handles malformed JSON via error middleware without leaking stack traces', async () => {
    const { app, logs } = buildTestApp();
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({ code: 'BAD_REQUEST', retryable: false });
    expect(JSON.stringify(res.body)).not.toContain('SyntaxError');
    expect(logs.length).toBeGreaterThan(0);
  });
});
