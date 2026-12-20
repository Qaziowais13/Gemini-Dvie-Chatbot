import type { ModelsResponse } from '@gemini-clone/shared';
import type { Request, RequestHandler, Response } from 'express';
import { defaultModelRegistry, type IModelRegistry } from '../ai/model-registry.js';

export type ModelsControllerRegistry = Pick<
  IModelRegistry,
  'defaultModelId' | 'listVerifiedModels'
>;

export function createModelsController(
  registry: ModelsControllerRegistry = defaultModelRegistry,
): RequestHandler {
  return (_req: Request, res: Response): void => {
    const body: ModelsResponse = {
      defaultModelId: registry.defaultModelId,
      models: registry.listVerifiedModels(),
    };
    res.status(200).json(body);
  };
}
