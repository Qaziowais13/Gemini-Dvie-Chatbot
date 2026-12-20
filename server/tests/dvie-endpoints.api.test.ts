import { DEFAULT_MODEL_ID, type VisualPlan } from '@gemini-clone/shared';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';
import { openDatabase } from '../src/db/database.js';
import { VisualRepo } from '../src/dvie/visual-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

function createDvieTestContext() {
  const db = openDatabase(':memory:');
  const conversationRepo = new ConversationRepo(db);
  const messageRepo = new MessageRepo(db);
  const visualRepo = new VisualRepo(db);
  const app = createApp({
    env: loadEnv({}),
    logger: createLogger(() => undefined),
    dvie: { visualRepo, conversationRepo },
  });
  return { db, app, conversationRepo, messageRepo, visualRepo };
}

describe('DVIE read endpoints (/api/v1/dvie/self-architecture & /conversations/:id/visuals)', () => {
  const openDbs: Array<{ close: () => void }> = [];

  afterEach(() => {
    while (openDbs.length > 0) openDbs.pop()?.close();
  });

  it('returns verified self-architecture visual plan with HTTP 200', async () => {
    const ctx = createDvieTestContext();
    openDbs.push(ctx.db);

    const res = await request(ctx.app).get('/api/v1/dvie/self-architecture');
    expect(res.status).toBe(200);
    expect(res.body.visual.sourceType).toBe('verified_self_arch');
    expect(res.body.visual.kind).toBe('architecture');
    expect(res.body.visual.nodes.length).toBeGreaterThan(5);
  });

  it('returns empty and populated conversation visuals, 400 bad UUID, and 404 unknown ID', async () => {
    const ctx = createDvieTestContext();
    openDbs.push(ctx.db);

    const badRes = await request(ctx.app).get('/api/v1/conversations/not-a-uuid/visuals');
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');

    const missingId = '00000000-0000-4000-8000-000000000099';
    const missingRes = await request(ctx.app).get(`/api/v1/conversations/${missingId}/visuals`);
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.error.code).toBe('NOT_FOUND');

    const conv = ctx.conversationRepo.create({ modelId: DEFAULT_MODEL_ID });
    const emptyRes = await request(ctx.app).get(`/api/v1/conversations/${conv.id}/visuals`);
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.visuals).toEqual([]);

    const msg = ctx.messageRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'Architecture explanation',
      turnIndex: 1,
    });
    const plan: VisualPlan = {
      kind: 'pipeline',
      title: 'Request Pipeline',
      summary: 'Express to Gemini flow',
      sourceType: 'rule_fallback',
      nodes: [{ id: 'p1', label: 'Express', level: 1, category: 'step', summary: 'API' }],
      edges: [],
      levels: [{ level: 1, title: 'Overview', description: 'Top', nodeIds: ['p1'] }],
      assets: [],
    };
    ctx.visualRepo.save(msg.id, plan);

    const fullRes = await request(ctx.app).get(`/api/v1/conversations/${conv.id}/visuals`);
    expect(fullRes.status).toBe(200);
    expect(fullRes.body.visuals).toHaveLength(1);
    expect(fullRes.body.visuals[0].messageId).toBe(msg.id);
    expect(fullRes.body.visuals[0].plan.title).toBe('Request Pipeline');
  });
});
