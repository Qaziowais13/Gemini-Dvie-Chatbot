import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('POST /api/v1/conversations/:id/messages/stream pre-SSE validation', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('returns 503 JSON when AI provider is not configured', async () => {
    harness = await createTestAppHarness();
    const conv = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = conv.body.conversation.id as string;

    const res = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Hello' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('UPSTREAM_ERROR');
  });

  it('returns JSON 400/404 before opening SSE headers for bad inputs or missing chats', async () => {
    harness = await createTestAppHarness(new FakeAiProvider());
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const badUuid = await request(harness.app)
      .post('/api/v1/conversations/not-a-uuid/messages/stream')
      .send({ content: 'Hi' });
    expect(badUuid.status).toBe(400);

    const emptyPrompt = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: '   ' });
    expect(emptyPrompt.status).toBe(400);

    const badModel = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Hi', modelId: 'models/gemini-2.5-flash' });
    expect(badModel.status).toBe(400);
    expect(badModel.body.error.code).toBe('VALIDATION_ERROR');

    const missing = await request(harness.app)
      .post('/api/v1/conversations/99999999-9999-4999-8999-999999999999/messages/stream')
      .send({ content: 'Hi' });
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });
});
