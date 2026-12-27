import type { DatabaseSync } from 'node:sqlite';
import type { Express } from 'express';
import { GeminiProvider } from './ai/gemini-provider.js';
import { createApp } from './app.js';
import { type ServerEnv, requireGeminiApiKey } from './config/env.js';
import type { ILogger } from './config/logger.js';
import { openDatabase } from './db/database.js';
import { DvieService } from './dvie/dvie-service.js';
import { VisualPlannerService } from './dvie/visual-planner-service.js';
import { VisualRepo } from './dvie/visual-repo.js';
import { Scene3dPlannerService } from './dvie-3d/scene3d-planner-service.js';
import { Scene3dService } from './dvie-3d/scene3d-service.js';
import { Visual3dRepo } from './dvie-3d/visual-3d-repo.js';
import { AttachmentRepo } from './repositories/attachment-repo.js';
import { ConversationRepo } from './repositories/conversation-repo.js';
import { MessageRepo } from './repositories/message-repo.js';
import { ChatOrchestrator } from './services/chat-orchestrator.js';
import { ConversationService } from './services/conversation-service.js';
import { RegenerateService } from './services/regenerate-service.js';
import { TitleService } from './services/title-service.js';
import { LocalUploadStore } from './storage/upload-store.js';

export interface ServerRuntime {
  readonly app: Express;
  readonly db: DatabaseSync;
}

export function buildServerRuntime(env: ServerEnv, logger: ILogger): ServerRuntime {
  const db = openDatabase(env.DB_PATH);
  const conversationRepo = new ConversationRepo(db);
  const messageRepo = new MessageRepo(db);
  const attachmentRepo = new AttachmentRepo(db);
  const visualRepo = new VisualRepo(db);
  const uploadStore = new LocalUploadStore(env.UPLOADS_DIR, logger);

  const conversationService = new ConversationService({
    conversationRepo,
    messageRepo,
    attachmentRepo,
    uploadStore,
  });

  const aiProvider = env.GEMINI_API_KEY
    ? new GeminiProvider({ apiKey: requireGeminiApiKey(env), timeoutMs: env.UPSTREAM_TIMEOUT_MS })
    : undefined;

  if (!aiProvider) {
    logger.warn('GEMINI_API_KEY is not configured; AI generation routes will return 503');
  }

  const titleService = aiProvider ? new TitleService({ aiProvider, logger }) : undefined;
  const dvieService = aiProvider
    ? new DvieService({ visualRepo, planner: new VisualPlannerService(aiProvider), logger })
    : undefined;
  const scene3dService = new Scene3dService({
    conversationRepo,
    messageRepo,
    visual3dRepo: new Visual3dRepo(db),
    planner: aiProvider ? new Scene3dPlannerService(aiProvider) : undefined,
  });
  const runnerDeps = aiProvider
    ? {
        aiProvider,
        conversationRepo,
        messageRepo,
        attachmentRepo,
        uploadStore,
        logger,
        titleService,
        dvieService,
      }
    : undefined;

  const app = createApp({
    env,
    logger,
    aiProvider,
    conversationService,
    chatOrchestrator: runnerDeps ? new ChatOrchestrator(runnerDeps) : undefined,
    regenerateService: runnerDeps ? new RegenerateService(runnerDeps) : undefined,
    rateLimit: {
      windowMs: env.RATE_LIMIT_WINDOW_MS,
      generalMax: env.RATE_LIMIT_GENERAL_MAX,
      chatMax: env.RATE_LIMIT_CHAT_MAX,
    },
    dvie: { visualRepo, conversationRepo },
    scene3dService,
  });

  return { app, db };
}
