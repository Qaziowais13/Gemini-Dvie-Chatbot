import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MODEL_ID, type VerifiedModelId } from '@gemini-clone/shared';
import { GeminiProvider } from './ai/gemini-provider.js';
import { createApp } from './app.js';
import { loadRuntimeEnv, requireGeminiApiKey } from './config/env.js';
import { createLogger } from './config/logger.js';
import { openDatabase } from './db/database.js';
import { AttachmentRepo } from './repositories/attachment-repo.js';
import { ConversationRepo } from './repositories/conversation-repo.js';
import { MessageRepo } from './repositories/message-repo.js';
import { ConversationService } from './services/conversation-service.js';
import { LocalUploadStore } from './storage/upload-store.js';

export const SERVER_NAME = 'gemini-clone-server';

export function getDefaultModelId(): VerifiedModelId {
  return DEFAULT_MODEL_ID;
}

export function startServer(): Server {
  const env = loadRuntimeEnv();
  const logger = createLogger();
  const db = openDatabase(env.DB_PATH);
  const uploadStore = new LocalUploadStore(env.UPLOADS_DIR, logger);
  const conversationService = new ConversationService({
    conversationRepo: new ConversationRepo(db),
    messageRepo: new MessageRepo(db),
    attachmentRepo: new AttachmentRepo(db),
    uploadStore,
  });
  const aiProvider = env.GEMINI_API_KEY
    ? new GeminiProvider({ apiKey: requireGeminiApiKey(env), timeoutMs: env.UPSTREAM_TIMEOUT_MS })
    : undefined;
  if (!aiProvider) {
    logger.warn('GEMINI_API_KEY is not configured; AI generation routes will fail until set');
  }

  const app = createApp({ env, logger, aiProvider, conversationService });
  const server = app.listen(env.PORT, () => {
    logger.info('Server started', { port: env.PORT, clientOrigin: env.CLIENT_ORIGIN });
  });
  const shutdown = (): void => {
    server.close(() => {
      db.close();
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
  return server;
}

const isDirectExecution =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  startServer();
}
