import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MODEL_ID, type VerifiedModelId } from '@gemini-clone/shared';
import { GeminiProvider } from './ai/gemini-provider.js';
import { createApp } from './app.js';
import { loadRuntimeEnv, requireGeminiApiKey } from './config/env.js';
import { createLogger } from './config/logger.js';

export const SERVER_NAME = 'gemini-clone-server';

export function getDefaultModelId(): VerifiedModelId {
  return DEFAULT_MODEL_ID;
}

export function startServer(): Server {
  const env = loadRuntimeEnv();
  const logger = createLogger();
  const aiProvider = env.GEMINI_API_KEY
    ? new GeminiProvider({
        apiKey: requireGeminiApiKey(env),
        timeoutMs: env.UPSTREAM_TIMEOUT_MS,
      })
    : undefined;
  if (!aiProvider) {
    logger.warn('GEMINI_API_KEY is not configured; AI generation routes will fail until set');
  }
  const app = createApp({ env, logger, aiProvider });
  return app.listen(env.PORT, () => {
    logger.info('Server started', { port: env.PORT, clientOrigin: env.CLIENT_ORIGIN });
  });
}

const isDirectExecution =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  startServer();
}
