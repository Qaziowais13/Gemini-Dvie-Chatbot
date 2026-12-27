import { DEFAULT_MODEL_ID, type Scene3dPlan } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database.js';
import { Visual3dRepo } from '../src/dvie-3d/visual-3d-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

const SAMPLE_SCENE: Scene3dPlan = {
  title: 'GEMM Tile Flow',
  domain: 'GPU Compute',
  summary: 'Matrix tile movement across HBM and SRAM.',
  nodes: [
    {
      id: 'hbm',
      label: 'HBM Memory',
      category: 'memory',
      primitive: 'box',
      position: [-3, 0, 0],
      scale: [1.5, 1, 1],
      color: '#3b82f6',
      layerId: 'layer_mem',
      summary: 'High bandwidth GPU memory.',
    },
  ],
  flows: [],
  toggles: [
    { id: 'layer_mem', label: 'Memory Layer', kind: 'layer', color: '#3b82f6', defaultOn: true },
  ],
};

describe('Visual3dRepo (message_visuals_3d)', () => {
  it('saves, updates, lists by conversation, and cascades delete on conversation removal', () => {
    const db = openDatabase(':memory:');
    const convRepo = new ConversationRepo(db);
    const msgRepo = new MessageRepo(db);
    const repo = new Visual3dRepo(db);

    const conv = convRepo.create({ title: 'GPU Chat', modelId: DEFAULT_MODEL_ID });
    const msg = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'GEMM explanation',
      turnIndex: 1,
    });

    const saved = repo.save(msg.id, SAMPLE_SCENE);
    expect(saved.domain).toBe('GPU Compute');
    expect(repo.findByMessageId(msg.id)?.scene.title).toBe('GEMM Tile Flow');
    expect(repo.listByConversationId(conv.id)).toHaveLength(1);

    const updated = repo.save(msg.id, { ...SAMPLE_SCENE, title: 'GEMM Tile Flow v2' });
    expect(updated.title).toBe('GEMM Tile Flow v2');
    expect(repo.listByConversationId(conv.id)).toHaveLength(1);

    convRepo.deleteById(conv.id);
    expect(repo.findByMessageId(msg.id)).toBeNull();
    expect(repo.listByConversationId(conv.id)).toHaveLength(0);
    db.close();
  });
});
