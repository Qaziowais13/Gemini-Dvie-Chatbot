import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

const EXPECTED_429 = {
  error: {
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please wait a moment and try again.',
    retryable: true,
  },
};

describe('Express rate limiting middleware', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('enforces stricter chatMax on /messages/stream with standardized 429 JSON', async () => {
    const fakeAi = new FakeAiProvider([{ chunks: [{ deltaText: 'ok' }] }]);
    harness = await createTestAppHarness(fakeAi, {
      windowMs: 60_000,
      generalMax: 20,
      chatMax: 2,
    });
    const conv = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = conv.body.conversation.id as string;

    const r1 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'First' });
    expect(r1.status).toBe(200);

    const r2 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Second' });
    expect(r2.status).toBe(200);

    const r3 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Third blocked' });
    expect(r3.status).toBe(429);
    expect(r3.body).toEqual(EXPECTED_429);
  });

  it('enforces generalMax on /api/v1/models while keeping /api/v1/health at 200', async () => {
    harness = await createTestAppHarness(new FakeAiProvider(), {
      windowMs: 60_000,
      generalMax: 2,
      chatMax: 2,
    });

    expect((await request(harness.app).get('/api/v1/models')).status).toBe(200);
    expect((await request(harness.app).get('/api/v1/models')).status).toBe(200);

    const blocked = await request(harness.app).get('/api/v1/models');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual(EXPECTED_429);

    const health = await request(harness.app).get('/api/v1/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
  });
});
