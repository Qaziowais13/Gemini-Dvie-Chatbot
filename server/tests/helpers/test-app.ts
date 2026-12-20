import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { Express } from 'express';
import type { IAiProvider } from '../../src/ai/ai-provider.js';
import { createApp } from '../../src/app.js';
import { loadEnv } from '../../src/config/env.js';
import { createLogger } from '../../src/config/logger.js';
import { openDatabase } from '../../src/db/database.js';
import type { RateLimitConfig } from '../../src/middleware/rate-limiter.js';
import { AttachmentRepo } from '../../src/repositories/attachment-repo.js';
import { ConversationRepo } from '../../src/repositories/conversation-repo.js';
import { MessageRepo } from '../../src/repositories/message-repo.js';
import { ChatOrchestrator } from '../../src/services/chat-orchestrator.js';
import { ConversationService } from '../../src/services/conversation-service.js';
import { RegenerateService } from '../../src/services/regenerate-service.js';
import { TitleService } from '../../src/services/title-service.js';
import { LocalUploadStore } from '../../src/storage/upload-store.js';

export interface TestAppHarness {
  readonly app: Express;
  readonly db: DatabaseSync;
  readonly uploadsDir: string;
  readonly conversationRepo: ConversationRepo;
  readonly messageRepo: MessageRepo;
  readonly attachmentRepo: AttachmentRepo;
  readonly uploadStore: LocalUploadStore;
  readonly chatOrchestrator?: ChatOrchestrator;
  readonly regenerateService?: RegenerateService;
  readonly cleanup: () => Promise<void>;
}

export async function createTestAppHarness(
  aiProvider?: IAiProvider,
  rateLimit?: RateLimitConfig,
): Promise<TestAppHarness> {
  const db = openDatabase(':memory:');
  const uploadsDir = await mkdtemp(path.join(os.tmpdir(), 'gemini-test-uploads-'));
  const logger = createLogger(() => undefined);
  const conversationRepo = new ConversationRepo(db);
  const messageRepo = new MessageRepo(db);
  const attachmentRepo = new AttachmentRepo(db);
  const uploadStore = new LocalUploadStore(uploadsDir, logger);
  const conversationService = new ConversationService({
    conversationRepo,
    messageRepo,
    attachmentRepo,
    uploadStore,
  });
  const titleService = aiProvider ? new TitleService({ aiProvider, logger }) : undefined;
  const runnerDeps = aiProvider
    ? {
        aiProvider,
        conversationRepo,
        messageRepo,
        attachmentRepo,
        uploadStore,
        logger,
        titleService,
      }
    : undefined;
  const chatOrchestrator = runnerDeps ? new ChatOrchestrator(runnerDeps) : undefined;
  const regenerateService = runnerDeps ? new RegenerateService(runnerDeps) : undefined;
  const app = createApp({
    env: loadEnv({}),
    logger,
    aiProvider,
    conversationService,
    chatOrchestrator,
    regenerateService,
    rateLimit,
  });

  return {
    app,
    db,
    uploadsDir,
    conversationRepo,
    messageRepo,
    attachmentRepo,
    uploadStore,
    chatOrchestrator,
    regenerateService,
    cleanup: async () => {
      db.close();
      await rm(uploadsDir, { recursive: true, force: true });
    },
  };
}
