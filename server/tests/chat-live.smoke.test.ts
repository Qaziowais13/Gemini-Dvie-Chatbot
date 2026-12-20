import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';
import { openDatabase } from '../src/db/database.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';
import { ChatOrchestrator } from '../src/services/chat-orchestrator.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)('ChatOrchestrator live streaming smoke', () => {
  it('streams meta -> delta* -> done and persists reply in :memory: SQLite', async () => {
    const env = loadEnv(process.env);
    const apiKey = requireGeminiApiKey(env);
    const db = openDatabase(':memory:');

    try {
      const conversationRepo = new ConversationRepo(db);
      const messageRepo = new MessageRepo(db);
      const orchestrator = new ChatOrchestrator({
        aiProvider: new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS }),
        conversationRepo,
        messageRepo,
        logger: createLogger(() => undefined),
      });

      const conv = conversationRepo.create({ title: 'Live E2E', modelId: DEFAULT_MODEL_ID });
      const events: string[] = [];
      let streamedText = '';

      await orchestrator.handleStreamTurn({
        conversationId: conv.id,
        content: 'Reply with SLICE_B_LIVE_OK and one brief sentence.',
        emit: (event, payload) => {
          events.push(event);
          if (event === 'delta' && 'text' in payload) {
            streamedText += payload.text;
          }
        },
      });

      expect(events[0]).toBe('meta');
      expect(events).toContain('delta');
      expect(events[events.length - 1]).toBe('done');
      expect(streamedText).toContain('SLICE_B_LIVE_OK');

      const persisted = messageRepo.listByConversation(conv.id);
      expect(persisted).toHaveLength(2);
      expect(persisted[1]?.status).toBe('completed');
      expect(persisted[1]?.content).toContain('SLICE_B_LIVE_OK');
    } finally {
      db.close();
    }
  }, 25000);
});
