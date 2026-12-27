import { Router } from 'express';
import type { IAiProvider } from '../ai/ai-provider.js';
import { DEFAULT_MODEL_ID, defaultModelRegistry } from '../ai/model-registry.js';
import { createChatController } from '../controllers/chat-controller.js';
import { createConversationController } from '../controllers/conversation-controller.js';
import { getHealth } from '../controllers/health-controller.js';
import {
  createModelsController,
  type ModelsControllerRegistry,
} from '../controllers/models-controller.js';
import { createDvieController, type DvieControllerDeps } from '../dvie/dvie-controller.js';
import { createScene3dController } from '../dvie-3d/scene3d-controller.js';
import type { IScene3dService } from '../dvie-3d/scene3d-service.js';
import {
  createChatRateLimiter,
  createGeneralRateLimiter,
  type RateLimitConfig,
} from '../middleware/rate-limiter.js';
import { conditionalUploadMiddleware } from '../middleware/upload-middleware.js';
import type { ChatOrchestrator } from '../services/chat-orchestrator.js';
import type { ConversationService } from '../services/conversation-service.js';
import type { RegenerateService } from '../services/regenerate-service.js';

export interface ApiRouterDependencies {
  readonly aiProvider?: IAiProvider;
  readonly conversationService?: ConversationService;
  readonly chatOrchestrator?: ChatOrchestrator;
  readonly regenerateService?: RegenerateService;
  readonly rateLimit?: RateLimitConfig;
  readonly dvie?: DvieControllerDeps;
  readonly scene3dService?: IScene3dService;
}

export function createApiRouter({
  aiProvider,
  conversationService,
  chatOrchestrator,
  regenerateService,
  rateLimit,
  dvie,
  scene3dService,
}: ApiRouterDependencies = {}): Router {
  const router = Router();
  const registry: ModelsControllerRegistry = aiProvider
    ? {
        defaultModelId: DEFAULT_MODEL_ID,
        listVerifiedModels: () => aiProvider.listVerifiedModels(),
      }
    : defaultModelRegistry;

  router.get('/health', getHealth);
  router.use(createGeneralRateLimiter(rateLimit));
  router.get('/models', createModelsController(registry));

  const dvieHandlers = createDvieController(dvie);
  router.get('/dvie/self-architecture', dvieHandlers.getSelfArchitecture);
  if (dvie?.visualRepo && dvie.conversationRepo) {
    router.get('/conversations/:id/visuals', dvieHandlers.listConversationVisuals);
  }
  if (scene3dService) {
    const s3d = createScene3dController(scene3dService);
    const s3dLimiter = createChatRateLimiter(rateLimit);
    router.get('/conversations/:id/visuals-3d', s3d.listConversationVisuals3d);
    router.post(
      '/conversations/:id/messages/:messageId/visual-3d',
      s3dLimiter,
      s3d.generateMessageVisual3d,
    );
  }

  if (conversationService) {
    const conv = createConversationController(conversationService);
    router.get('/conversations', conv.list);
    router.post('/conversations', conv.create);
    router.get('/conversations/:id', conv.getById);
    router.patch('/conversations/:id', conv.update);
    router.delete('/conversations/:id', conv.remove);
  }

  if (conversationService || chatOrchestrator || regenerateService) {
    const chat = createChatController({ chatOrchestrator, regenerateService });
    const chatLimiter = createChatRateLimiter(rateLimit);
    router.post(
      '/conversations/:id/messages/stream',
      chatLimiter,
      conditionalUploadMiddleware,
      chat.streamMessage,
    );
    router.post('/conversations/:id/regenerate', chatLimiter, chat.regenerate);
  }

  return router;
}
