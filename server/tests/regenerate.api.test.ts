import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('POST /api/v1/conversations/:id/regenerate', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('replaces the latest assistant reply while preserving the user turn', async () => {
    const fakeAi = new FakeAiProvider([
      { chunks: [{ deltaText: 'Original answer', tokenCount: 10 }] },
      {
        chunks: [
          { deltaText: 'Regenerated ', tokenCount: 12 },
          { deltaText: 'answer!', tokenCount: 15 },
        ],
      },
    ]);
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Explain closures' });

    const before = harness.messageRepo.listByConversation(convId);
    expect(before).toHaveLength(2);
    const userId = before[0]?.id;
    const oldAssistantId = before[1]?.id;

    const regen = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/regenerate`)
      .send({ modelId: 'models/gemini-3-flash-preview' });
    expect(regen.status).toBe(200);
    const events = parseSseStream(regen.text);
    expect(events.map((e) => e.event)).toEqual(['meta', 'delta', 'delta', 'done']);

    const after = harness.messageRepo.listByConversation(convId);
    expect(after).toHaveLength(2);
    expect(after[0]?.id).toBe(userId);
    expect(after[1]?.id).not.toBe(oldAssistantId);
    expect(after[1]?.content).toBe('Regenerated answer!');
    expect(after[1]?.modelId).toBe('models/gemini-3-flash-preview');
  });

  it('returns 400 VALIDATION_ERROR when no user message exists and 404 for unknown conversation', async () => {
    harness = await createTestAppHarness(new FakeAiProvider());
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const emptyRes = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/regenerate`)
      .send({});
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');

    const missingRes = await request(harness.app)
      .post('/api/v1/conversations/99999999-9999-4999-8999-999999999999/regenerate')
      .send({});
    expect(missingRes.status).toBe(404);
  });
});
