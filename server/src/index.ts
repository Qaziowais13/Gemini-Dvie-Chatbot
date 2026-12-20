import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MODEL_ID, type VerifiedModelId } from '@gemini-clone/shared';
import { createApp } from './app.js';
import { loadRuntimeEnv } from './config/env.js';
import { createLogger } from './config/logger.js';

export const SERVER_NAME = 'gemini-clone-server';

export function getDefaultModelId(): VerifiedModelId {
  return DEFAULT_MODEL_ID;
}

export function startServer(): Server {
  const env = loadRuntimeEnv();
  const logger = createLogger();
  const app = createApp({ env, logger });
  return app.listen(env.PORT, () => {
    logger.info('Server started', { port: env.PORT, clientOrigin: env.CLIENT_ORIGIN });
  });
}

const isDirectExecution =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  startServer();
}
