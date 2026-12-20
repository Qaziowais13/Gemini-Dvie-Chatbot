import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { openDatabase } from '../src/db/database.js';
import { AttachmentRepo } from '../src/repositories/attachment-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

describe('ConversationRepo (:memory: SQLite)', () => {
  let db: DatabaseSync;
  let convRepo: ConversationRepo;
  let msgRepo: MessageRepo;
  let attRepo: AttachmentRepo;

  beforeEach(() => {
    db = openDatabase(':memory:');
    convRepo = new ConversationRepo(db);
    msgRepo = new MessageRepo(db);
    attRepo = new AttachmentRepo(db);
  });

  afterEach(() => {
    db.close();
  });

  it('supports CRUD and orders conversations by updated_at DESC', () => {
    const first = convRepo.create({
      title: 'Older Chat',
      modelId: DEFAULT_MODEL_ID,
      now: '2026-12-20T01:00:00.000Z',
    });
    const second = convRepo.create({
      title: 'Newer Chat',
      modelId: DEFAULT_MODEL_ID,
      now: '2026-12-20T02:00:00.000Z',
    });

    expect(convRepo.list().map((c) => c.id)).toEqual([second.id, first.id]);

    const updated = convRepo.update(first.id, {
      title: 'Renamed First',
      modelId: 'models/gemini-3-flash-preview',
      updatedAt: '2026-12-20T03:00:00.000Z',
    });
    expect(updated?.title).toBe('Renamed First');
    expect(convRepo.findById(first.id)?.modelId).toBe('models/gemini-3-flash-preview');
    expect(convRepo.list().map((c) => c.id)).toEqual([first.id, second.id]);
  });

  it('cascades deletes to child messages and attachments', () => {
    const conv = convRepo.create({ title: 'Cascade Target', modelId: DEFAULT_MODEL_ID });
    const msg = msgRepo.create({
      conversationId: conv.id,
      role: 'user',
      content: 'Analyze image',
      turnIndex: 0,
    });
    attRepo.create({
      messageId: msg.id,
      originalName: 'diagram.png',
      storedName: '11111111-1111-4111-8111-111111111111.png',
      mimeType: 'image/png',
      byteSize: 2048,
    });

    expect(convRepo.deleteById(conv.id)).toBe(true);
    expect(msgRepo.listByConversation(conv.id)).toHaveLength(0);
    expect(attRepo.listStoredNamesByConversation(conv.id)).toHaveLength(0);
  });

  it('stores SQL-injection strings literally via parameterized queries', () => {
    const payload = "'); DROP TABLE conversations; --";
    const conv = convRepo.create({ title: payload, modelId: DEFAULT_MODEL_ID });
    expect(convRepo.findById(conv.id)?.title).toBe(payload);
    expect(convRepo.list()).toHaveLength(1);
  });
});
