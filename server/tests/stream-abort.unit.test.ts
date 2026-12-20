import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { createLogger } from '../src/config/logger.js';
import { openDatabase } from '../src/db/database.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';
import { ChatOrchestrator } from '../src/services/chat-orchestrator.js';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';

describe('stream stop/abort handling', () => {
  let db: DatabaseSync;
  let convRepo: ConversationRepo;
  let msgRepo: MessageRepo;

  beforeEach(() => {
    db = openDatabase(':memory:');
    convRepo = new ConversationRepo(db);
    msgRepo = new MessageRepo(db);
  });

  afterEach(() => {
    db.close();
  });

  it('saves partial reply with status=stopped and emits no error when aborted mid-stream', async () => {
    const abortController = new AbortController();
    const fakeAi = new FakeAiProvider([
      {
        chunks: [{ deltaText: 'First part. ' }, { deltaText: 'Never emitted.' }],
        onBeforeChunk: (index) => {
          if (index === 1) {
            abortController.abort();
          }
        },
      },
    ]);

    const conv = convRepo.create({
      title: 'Abort Test',
      modelId: DEFAULT_MODEL_ID,
      now: '2026-12-20T00:00:00.000Z',
    });
    const orchestrator = new ChatOrchestrator({
      aiProvider: fakeAi,
      conversationRepo: convRepo,
      messageRepo: msgRepo,
      logger: createLogger(() => undefined),
    });

    const events: string[] = [];
    await orchestrator.handleStreamTurn({
      conversationId: conv.id,
      content: 'Write a long essay',
      signal: abortController.signal,
      emit: (event) => events.push(event),
    });

    expect(events).toEqual(['meta', 'delta']);
    expect(events).not.toContain('error');
    expect(events).not.toContain('done');

    const saved = msgRepo.listByConversation(conv.id);
    expect(saved).toHaveLength(2);
    expect(saved[1]?.role).toBe('model');
    expect(saved[1]?.status).toBe('stopped');
    expect(saved[1]?.content).toBe('First part. ');
    expect(convRepo.findById(conv.id)?.updatedAt).not.toBe('2026-12-20T00:00:00.000Z');
  });
});
