import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('Turn-1 auto-titling SSE & persistence', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('emits meta -> delta* -> title -> done on turn 1 and skips title on turn 2', async () => {
    const fakeAi = new FakeAiProvider(
      [
        { chunks: [{ deltaText: 'SQLite uses WAL.' }] },
        { chunks: [{ deltaText: 'Follow-up answer.' }] },
      ],
      { title: 'SQLite WAL Overview' },
    );
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const r1 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Explain SQLite WAL mode' });
    expect(r1.status).toBe(200);

    const ev1 = parseSseStream(r1.text);
    expect(ev1.map((e) => e.event)).toEqual(['meta', 'delta', 'title', 'done']);
    expect(ev1[2]?.data).toEqual({ conversationId: convId, title: 'SQLite WAL Overview' });
    expect(harness.conversationRepo.findById(convId)?.title).toBe('SQLite WAL Overview');

    const r2 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Give an example pragma' });
    const ev2 = parseSseStream(r2.text);
    expect(ev2.map((e) => e.event)).toEqual(['meta', 'delta', 'done']);
    expect(fakeAi.titleCalls).toHaveLength(1);
    expect(harness.conversationRepo.findById(convId)?.title).toBe('SQLite WAL Overview');
  });

  it('emits fallback title and done cleanly when generateTitle hits 429', async () => {
    const fakeAi = new FakeAiProvider([{ chunks: [{ deltaText: 'Reply ok' }] }], {
      errorToThrow: { status: 429, message: 'RESOURCE_EXHAUSTED' },
    });
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const res = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Explain EventSource vs Fetch SSE' });
    expect(res.status).toBe(200);

    const events = parseSseStream(res.text);
    expect(events.map((e) => e.event)).toEqual(['meta', 'delta', 'title', 'done']);
    expect(events[2]?.data).toEqual({
      conversationId: convId,
      title: 'Explain EventSource vs Fetch SSE',
    });
    expect(harness.conversationRepo.findById(convId)?.title).toBe(
      'Explain EventSource vs Fetch SSE',
    );
  });
});
