import { Router } from 'express';
import type { IAiProvider } from '../ai/ai-provider.js';
import { DEFAULT_MODEL_ID, defaultModelRegistry } from '../ai/model-registry.js';
import { createConversationController } from '../controllers/conversation-controller.js';
import { getHealth } from '../controllers/health-controller.js';
import {
  createModelsController,
  type ModelsControllerRegistry,
} from '../controllers/models-controller.js';
import type { ConversationService } from '../services/conversation-service.js';

export interface ApiRouterDependencies {
  readonly aiProvider?: IAiProvider;
  readonly conversationService?: ConversationService;
}

export function createApiRouter({
  aiProvider,
  conversationService,
}: ApiRouterDependencies = {}): Router {
  const router = Router();
  const registry: ModelsControllerRegistry = aiProvider
    ? {
        defaultModelId: DEFAULT_MODEL_ID,
        listVerifiedModels: () => aiProvider.listVerifiedModels(),
      }
    : defaultModelRegistry;

  router.get('/health', getHealth);
  router.get('/models', createModelsController(registry));

  if (conversationService) {
    const conv = createConversationController(conversationService);
    router.get('/conversations', conv.list);
    router.post('/conversations', conv.create);
    router.get('/conversations/:id', conv.getById);
    router.patch('/conversations/:id', conv.update);
    router.delete('/conversations/:id', conv.remove);
  }

  return router;
}
