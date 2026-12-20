import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

const SYNTHETIC_KEY = ['AI', 'za', 'SyStreamErrFixture0003'].join('');

describe('POST /api/v1/conversations/:id/messages/stream', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('streams meta -> delta* -> done and carries multi-turn context across turns', async () => {
    const fakeAi = new FakeAiProvider([
      { chunks: [{ deltaText: 'Alpha ' }, { deltaText: 'Beta', tokenCount: 14 }] },
      { chunks: [{ deltaText: 'Recalled turn 1', tokenCount: 22 }] },
    ]);
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const r1 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Remember secret COBALT' });
    expect(r1.status).toBe(200);
    expect(r1.headers['content-type']).toContain('text/event-stream');

    const ev1 = parseSseStream(r1.text);
    expect(ev1.map((e) => e.event)).toEqual(['meta', 'delta', 'delta', 'title', 'done']);
    expect(ev1[4]?.data.status).toBe('completed');
    expect(ev1[4]?.data.tokenCount).toBe(14);

    const r2 = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'What was the secret?' });
    expect(r2.status).toBe(200);
    expect(fakeAi.calls[1]?.turns).toHaveLength(3);
    expect(fakeAi.calls[1]?.turns[0]?.parts[0]).toEqual({
      type: 'text',
      text: 'Remember secret COBALT',
    });
    expect(fakeAi.calls[1]?.turns[1]?.parts[0]).toEqual({ type: 'text', text: 'Alpha Beta' });
    expect(harness.messageRepo.listByConversation(convId)).toHaveLength(4);
  });

  it('emits sanitized SSE error event and persists partial reply on mid-stream failure', async () => {
    const fakeAi = new FakeAiProvider([
      {
        chunks: [{ deltaText: 'Partial ' }],
        throwAfterChunk: 0,
        errorToThrow: { status: 429, message: `Quota hit with ${SYNTHETIC_KEY}` },
      },
    ]);
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const res = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Trigger 429' });
    const events = parseSseStream(res.text);
    const errEv = events.find((e) => e.event === 'error');
    expect(errEv?.data).toMatchObject({ code: 'RATE_LIMITED', retryable: true });
    expect(res.text).not.toContain(SYNTHETIC_KEY);
    expect(res.text).not.toContain('stack');

    const saved = harness.messageRepo.listByConversation(convId);
    expect(saved[1]?.status).toBe('stopped');
    expect(saved[1]?.content).toBe('Partial ');
  });
});
