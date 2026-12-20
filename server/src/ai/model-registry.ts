import {
  DEFAULT_MODEL_ID as SHARED_DEFAULT_MODEL_ID,
  VERIFIED_MODELS as SHARED_VERIFIED_MODELS,
  type ModelInfo,
  type VerifiedModelId,
} from '@gemini-clone/shared';
import { badRequestError } from '../errors/app-error.js';

export const DEFAULT_MODEL_ID: VerifiedModelId = SHARED_DEFAULT_MODEL_ID;

export const VERIFIED_MODELS: readonly ModelInfo[] = SHARED_VERIFIED_MODELS;

const ALLOWED_MODEL_IDS = new Set<string>(VERIFIED_MODELS.map((model) => model.id));

export interface IModelRegistry {
  readonly defaultModelId: VerifiedModelId;
  listVerifiedModels(): ModelInfo[];
  isAllowedModel(modelId: string): modelId is VerifiedModelId;
  assertAllowedModel(modelId: string): VerifiedModelId;
}

export function listVerifiedModels(): ModelInfo[] {
  return [...VERIFIED_MODELS];
}

export function isAllowedModel(modelId: string): modelId is VerifiedModelId {
  return ALLOWED_MODEL_IDS.has(modelId);
}

export function assertAllowedModel(modelId: string): VerifiedModelId {
  if (!isAllowedModel(modelId)) {
    throw badRequestError(
      `Model "${modelId}" is not in the verified Free-Tier allow-list.`,
      'VALIDATION_ERROR',
    );
  }
  return modelId;
}

export const defaultModelRegistry: IModelRegistry = {
  defaultModelId: DEFAULT_MODEL_ID,
  listVerifiedModels,
  isAllowedModel,
  assertAllowedModel,
};
