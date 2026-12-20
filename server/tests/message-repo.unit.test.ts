import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { openDatabase } from '../src/db/database.js';
import { AttachmentRepo } from '../src/repositories/attachment-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';

describe('MessageRepo and AttachmentRepo (:memory: SQLite)', () => {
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

  it('caps listRecentContext at 20 chronological turns and excludes status = error', () => {
    const conv = convRepo.create({ title: 'Long Thread', modelId: DEFAULT_MODEL_ID });
    for (let i = 0; i < 25; i += 1) {
      const isError = i === 10 || i === 22;
      msgRepo.create({
        conversationId: conv.id,
        role: i % 2 === 0 ? 'user' : 'model',
        content: `turn-${i}`,
        status: isError ? 'error' : 'complete',
        errorCode: isError ? 'RATE_LIMITED' : null,
        turnIndex: i,
      });
    }

    const all = msgRepo.listByConversation(conv.id);
    expect(all).toHaveLength(25);
    expect(all[0]?.turnIndex).toBe(0);
    expect(all[24]?.turnIndex).toBe(24);

    const context = msgRepo.listRecentContext(conv.id);
    expect(context).toHaveLength(20);
    expect(context.some((m) => m.status === 'error')).toBe(false);
    expect(context[0]?.turnIndex).toBe(3);
    expect(context[19]?.turnIndex).toBe(24);
  });

  it('supports updateContentAndStatus, findLatestByRole, deleteById, and storedNames lookup', () => {
    const conv = convRepo.create({ title: 'Attachments Test', modelId: DEFAULT_MODEL_ID });
    const m1 = msgRepo.create({
      conversationId: conv.id,
      role: 'user',
      content: 'First prompt',
      turnIndex: 0,
    });
    const m2 = msgRepo.create({
      conversationId: conv.id,
      role: 'model',
      content: 'Partial',
      status: 'streaming',
      turnIndex: 1,
    });
    attRepo.create({
      messageId: m1.id,
      originalName: 'spec.pdf',
      storedName: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.pdf',
      mimeType: 'application/pdf',
      byteSize: 4096,
    });

    const updated = msgRepo.updateContentAndStatus(m2.id, {
      content: 'Partial stopped text',
      status: 'stopped',
      outputTokens: 12,
    });
    expect(updated?.status).toBe('stopped');
    expect(msgRepo.findLatestByRole(conv.id, 'user')?.id).toBe(m1.id);
    expect(attRepo.listStoredNamesByConversation(conv.id)).toEqual([
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.pdf',
    ]);
    expect(attRepo.listByMessageIds([m1.id]).get(m1.id)).toHaveLength(1);
    expect(msgRepo.deleteById(m2.id)).toBe(true);
  });
});
