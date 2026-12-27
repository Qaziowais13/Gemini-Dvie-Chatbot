import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { IAiProvider } from './ai/ai-provider.js';
import type { ServerEnv } from './config/env.js';
import type { ILogger } from './config/logger.js';
import type { DvieControllerDeps } from './dvie/dvie-controller.js';
import type { IScene3dService } from './dvie-3d/scene3d-service.js';
import { createErrorMiddleware, notFoundMiddleware } from './middleware/error-middleware.js';
import type { RateLimitConfig } from './middleware/rate-limiter.js';
import { createApiRouter } from './routes/api-routes.js';
import type { ChatOrchestrator } from './services/chat-orchestrator.js';
import type { ConversationService } from './services/conversation-service.js';
import type { RegenerateService } from './services/regenerate-service.js';

export interface AppDependencies {
  readonly env: ServerEnv;
  readonly logger: ILogger;
  readonly aiProvider?: IAiProvider;
  readonly conversationService?: ConversationService;
  readonly chatOrchestrator?: ChatOrchestrator;
  readonly regenerateService?: RegenerateService;
  readonly rateLimit?: RateLimitConfig;
  readonly dvie?: DvieControllerDeps;
  readonly scene3dService?: IScene3dService;
}

export function createApp({
  env,
  logger,
  aiProvider,
  conversationService,
  chatOrchestrator,
  regenerateService,
  rateLimit,
  dvie,
  scene3dService,
}: AppDependencies): Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));
  app.use(
    '/api/v1',
    createApiRouter({
      aiProvider,
      conversationService,
      chatOrchestrator,
      regenerateService,
      rateLimit,
      dvie,
      scene3dService,
    }),
  );
  app.use(notFoundMiddleware);
  app.use(createErrorMiddleware(logger));
  return app;
}
