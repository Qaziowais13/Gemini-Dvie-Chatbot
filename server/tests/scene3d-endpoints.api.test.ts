import { DEFAULT_MODEL_ID, type Scene3dPlan } from '@gemini-clone/shared';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';
import { openDatabase } from '../src/db/database.js';
import { Scene3dService } from '../src/dvie-3d/scene3d-service.js';
import { Visual3dRepo } from '../src/dvie-3d/visual-3d-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

const MOCK_PLAN: Scene3dPlan = {
  title: 'Blood Circulation 3D',
  domain: 'Biology',
  summary: 'Oxygenated and deoxygenated pathways.',
  nodes: [
    {
      id: 'heart',
      label: 'Heart',
      category: 'organ',
      primitive: 'sphere',
      position: [0, 0, 0],
      scale: [1.2, 1.2, 1.2],
      color: '#ef4444',
      layerId: 'layer_organs',
      summary: 'Pumps blood.',
    },
  ],
  flows: [
    {
      id: 'ox',
      label: 'Oxygenated',
      points: [
        [0, 0, 0],
        [3, 1, 0],
      ],
      particleColor: '#ef4444',
      speed: 1,
      toggleId: 'toggle_ox',
    },
  ],
  toggles: [
    { id: 'toggle_ox', label: 'Oxygenated', kind: 'flow', color: '#ef4444', defaultOn: true },
  ],
};

describe('DVIE 3D endpoints (/visual-3d and /visuals-3d)', () => {
  it('generates, caches, forces regeneration, lists, and validates UUIDs/404s', async () => {
    const db = openDatabase(':memory:');
    const conversationRepo = new ConversationRepo(db);
    const messageRepo = new MessageRepo(db);
    const generateScene = vi.fn().mockResolvedValue(MOCK_PLAN);
    const scene3dService = new Scene3dService({
      conversationRepo,
      messageRepo,
      visual3dRepo: new Visual3dRepo(db),
      planner: { generateScene },
    });
    const app = createApp({ env: loadEnv({}), logger: createLogger(), scene3dService });
    const conv = conversationRepo.create({ title: 'Bio', modelId: DEFAULT_MODEL_ID });
    messageRepo.create({ conversationId: conv.id, role: 'user', content: 'Blood', turnIndex: 0 });
    const m = messageRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'Flow',
      turnIndex: 1,
    });
    const url = `/api/v1/conversations/${conv.id}/messages/${m.id}/visual-3d`;

    const first = await request(app).post(url).send({});
    expect(first.status).toBe(200);
    expect(first.body.cached).toBe(false);
    const second = await request(app).post(url).send({});
    expect(second.body.cached).toBe(true);
    expect(generateScene).toHaveBeenCalledTimes(1);
    const forced = await request(app).post(url).send({ force: true });
    expect(forced.body.cached).toBe(false);
    expect(generateScene).toHaveBeenCalledTimes(2);

    const list = await request(app).get(`/api/v1/conversations/${conv.id}/visuals-3d`);
    expect(list.status).toBe(200);
    expect(list.body.visuals3d).toHaveLength(1);
    expect((await request(app).get('/api/v1/conversations/not-a-uuid/visuals-3d')).status).toBe(
      400,
    );
    const missing = '00000000-0000-4000-8000-000000000000';
    expect((await request(app).get(`/api/v1/conversations/${missing}/visuals-3d`)).status).toBe(
      404,
    );
    db.close();
  });
});
