import { Router } from 'express';
import type { IAiProvider } from '../ai/ai-provider.js';
import { DEFAULT_MODEL_ID, defaultModelRegistry } from '../ai/model-registry.js';
import { getHealth } from '../controllers/health-controller.js';
import {
  createModelsController,
  type ModelsControllerRegistry,
} from '../controllers/models-controller.js';

export interface ApiRouterDependencies {
  readonly aiProvider?: IAiProvider;
}

export function createApiRouter({ aiProvider }: ApiRouterDependencies = {}): Router {
  const router = Router();
  const registry: ModelsControllerRegistry = aiProvider
    ? {
        defaultModelId: DEFAULT_MODEL_ID,
        listVerifiedModels: () => aiProvider.listVerifiedModels(),
      }
    : defaultModelRegistry;

  router.get('/health', getHealth);
  router.get('/models', createModelsController(registry));
  return router;
}
