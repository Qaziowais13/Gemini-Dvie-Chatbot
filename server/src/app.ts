import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { ServerEnv } from './config/env.js';
import type { ILogger } from './config/logger.js';
import { createErrorMiddleware, notFoundMiddleware } from './middleware/error-middleware.js';
import { createApiRouter } from './routes/api-routes.js';

export interface AppDependencies {
  readonly env: ServerEnv;
  readonly logger: ILogger;
}

export function createApp({ env, logger }: AppDependencies): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', createApiRouter());
  app.use(notFoundMiddleware);
  app.use(createErrorMiddleware(logger));
  return app;
}
