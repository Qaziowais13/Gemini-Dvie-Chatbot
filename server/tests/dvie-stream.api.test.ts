import { DEFAULT_MODEL_ID } from '@gemini-clone/shared';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { AppError } from '../src/errors/app-error.js';
import { buildSampleAiPlanJson, createDvieStreamApp } from './helpers/dvie-fixtures.js';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';

describe('POST /messages/stream non-fatal DVIE SSE integration', () => {
  const openDbs: Array<{ close: () => void }> = [];

  afterEach(() => {
    while (openDbs.length > 0) openDbs.pop()?.close();
  });

  it('emits visual_status and visual_plan before done and persists visual for GET /visuals', async () => {
    const ai = new FakeAiProvider([
      {
        chunks: [
          { deltaText: 'Pipeline ', tokenCount: 2 },
          { deltaText: 'ready.', tokenCount: 4 },
        ],
      },
    ]);
    ai.setJsonBehavior({ json: buildSampleAiPlanJson('pipeline', 'Streaming Pipeline') });
    const ctx = createDvieStreamApp(ai);
    openDbs.push(ctx.db);
    const conv = ctx.conversationRepo.create({ modelId: DEFAULT_MODEL_ID });

    const res = await request(ctx.app)
      .post(`/api/v1/conversations/${conv.id}/messages/stream`)
      .send({ content: 'Explain SSE streaming pipeline', dvieMode: 'auto' });

    expect(res.status).toBe(200);
    const frames = parseSseStream(res.text);
    const names = frames.map((f) => f.event);
    expect(names).toContain('visual_status');
    expect(names).toContain('visual_plan');
    expect(names.indexOf('visual_plan')).toBeLessThan(names.indexOf('done'));

    const savedRes = await request(ctx.app).get(`/api/v1/conversations/${conv.id}/visuals`);
    expect(savedRes.status).toBe(200);
    expect(savedRes.body.visuals).toHaveLength(1);
    expect(savedRes.body.visuals[0].plan.title).toBe('Streaming Pipeline');
  });

  it('delivers complete text chat and done even when DVIE planner hits 429', async () => {
    const ai = new FakeAiProvider([
      { chunks: [{ deltaText: 'Full normal answer.', tokenCount: 5 }] },
    ]);
    ai.setJsonBehavior({ errorToThrow: new AppError(429, 'RATE_LIMITED', 'Quota exceeded', true) });
    const ctx = createDvieStreamApp(ai);
    openDbs.push(ctx.db);
    const conv = ctx.conversationRepo.create({ modelId: DEFAULT_MODEL_ID });

    const res = await request(ctx.app)
      .post(`/api/v1/conversations/${conv.id}/messages/stream`)
      .send({ content: 'Explain microservices architecture', dvieMode: 'auto' });

    expect(res.status).toBe(200);
    const frames = parseSseStream(res.text);
    const deltas = frames
      .filter((f) => f.event === 'delta')
      .map((f) => (f.data as { text: string }).text)
      .join('');
    expect(deltas).toBe('Full normal answer.');
    expect(frames[frames.length - 1]?.event).toBe('done');
    expect(frames.some((f) => f.event === 'error')).toBe(false);
    expect(
      frames.some(
        (f) => f.event === 'visual_status' && (f.data as { stage: string }).stage === 'unavailable',
      ),
    ).toBe(true);
  });
});
