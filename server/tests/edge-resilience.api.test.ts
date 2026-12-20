import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

const FAKE_SECRET = ['AI', 'za', 'SyHardeningFixture0009'].join('');

describe('Edge-case validation and mid-stream SSE error resilience', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('rejects >32000 char prompts, whitespace-only prompts, deprecated and Pro models', async () => {
    harness = await createTestAppHarness(new FakeAiProvider());
    const conv = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = conv.body.conversation.id as string;
    const url = `/api/v1/conversations/${convId}/messages/stream`;

    const tooLong = await request(harness.app)
      .post(url)
      .send({ content: 'a'.repeat(32001) });
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.error.code).toBe('VALIDATION_ERROR');

    const blank = await request(harness.app).post(url).send({ content: '   \n\t  ' });
    expect(blank.status).toBe(400);
    expect(blank.body.error.code).toBe('VALIDATION_ERROR');

    const deprecated = await request(harness.app)
      .post(url)
      .send({ content: 'Hi', modelId: 'models/gemini-2.5-flash' });
    expect(deprecated.status).toBe(400);
    expect(deprecated.body.error.code).toBe('VALIDATION_ERROR');

    const blockedPro = await request(harness.app)
      .post(url)
      .send({ content: 'Hi', modelId: 'models/gemini-pro-latest' });
    expect(blockedPro.status).toBe(400);
    expect(blockedPro.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('classifies mid-stream 429, 504 timeout, and 422 safety errors with zero secret/stack leaks', async () => {
    const timeoutErr = Object.assign(new Error(`Timeout with key ${FAKE_SECRET}`), {
      name: 'TimeoutError',
    });
    const safetyErr = Object.assign(new Error(`Blocked SAFETY ${FAKE_SECRET}`), {
      status: 422,
      finishReason: 'SAFETY',
    });
    const fakeAi = new FakeAiProvider([
      {
        chunks: [{ deltaText: 'Part1' }],
        throwAfterChunk: 0,
        errorToThrow: Object.assign(new Error(`Quota ${FAKE_SECRET}`), { status: 429 }),
      },
      { chunks: [], errorToThrow: timeoutErr },
      { chunks: [], errorToThrow: safetyErr },
    ]);
    harness = await createTestAppHarness(fakeAi);
    const conv = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = conv.body.conversation.id as string;
    const url = `/api/v1/conversations/${convId}/messages/stream`;

    const cases = [
      { prompt: 'Trigger 429', code: 'RATE_LIMITED', retryable: true },
      { prompt: 'Trigger 504', code: 'UPSTREAM_TIMEOUT', retryable: true },
      { prompt: 'Trigger 422', code: 'SAFETY_BLOCKED', retryable: false },
    ] as const;

    for (const c of cases) {
      const res = await request(harness.app).post(url).send({ content: c.prompt });
      expect(res.status).toBe(200);
      const errEvent = parseSseStream(res.text).find((e) => e.event === 'error');
      expect(errEvent?.data).toMatchObject({ code: c.code, retryable: c.retryable });
      expect(res.text).not.toContain(FAKE_SECRET);
      expect(res.text).not.toContain('at ');
    }
  });
});
