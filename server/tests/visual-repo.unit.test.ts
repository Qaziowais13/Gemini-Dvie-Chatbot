import { DEFAULT_MODEL_ID, type VisualPlan } from '@gemini-clone/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database.js';
import { VisualRepo } from '../src/dvie/visual-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

function samplePlan(title: string): VisualPlan {
  return {
    kind: 'architecture',
    title,
    summary: `Summary for ${title}`,
    sourceType: 'verified_self_arch',
    nodes: [{ id: 'n1', label: 'API', level: 1, category: 'system', summary: 'Express server' }],
    edges: [],
    levels: [{ level: 1, title: 'Overview', description: 'System level', nodeIds: ['n1'] }],
    assets: [{ id: 'a1', label: 'Server', iconKey: 'server', caption: 'Express' }],
  };
}

describe('VisualRepo (:memory: node:sqlite)', () => {
  let db = openDatabase(':memory:');

  afterEach(() => {
    db.close();
    db = openDatabase(':memory:');
  });

  it('saves, upserts, finds by messageId, and lists visuals by conversationId in order', () => {
    const convRepo = new ConversationRepo(db);
    const msgRepo = new MessageRepo(db);
    const visualRepo = new VisualRepo(db);

    const conv = convRepo.create({ modelId: DEFAULT_MODEL_ID });
    const msg1 = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'First reply',
      turnIndex: 1,
    });
    const msg2 = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'Second reply',
      turnIndex: 3,
    });

    visualRepo.save(msg1.id, samplePlan('Initial Plan'), '2026-12-20T00:00:01.000Z');
    visualRepo.save(msg1.id, samplePlan('Updated Plan'), '2026-12-20T00:00:02.000Z');
    visualRepo.save(msg2.id, samplePlan('Turn Two Plan'), '2026-12-20T00:00:03.000Z');

    const loaded = visualRepo.findByMessageId(msg1.id);
    expect(loaded?.plan.title).toBe('Updated Plan');

    const list = visualRepo.listByConversationId(conv.id);
    expect(list.map((v) => v.plan.title)).toEqual(['Updated Plan', 'Turn Two Plan']);
  });

  it('cascade-deletes visuals when parent message or conversation is deleted', () => {
    const convRepo = new ConversationRepo(db);
    const msgRepo = new MessageRepo(db);
    const visualRepo = new VisualRepo(db);

    const conv = convRepo.create({ modelId: DEFAULT_MODEL_ID });
    const msg1 = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'A',
      turnIndex: 1,
    });
    const msg2 = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'B',
      turnIndex: 2,
    });

    visualRepo.save(msg1.id, samplePlan('Plan A'));
    visualRepo.save(msg2.id, samplePlan('Plan B'));

    expect(msgRepo.deleteById(msg1.id)).toBe(true);
    expect(visualRepo.findByMessageId(msg1.id)).toBeNull();
    expect(visualRepo.findByMessageId(msg2.id)).not.toBeNull();

    expect(convRepo.deleteById(conv.id)).toBe(true);
    expect(visualRepo.findByMessageId(msg2.id)).toBeNull();
    expect(visualRepo.listByConversationId(conv.id)).toEqual([]);
  });
});
