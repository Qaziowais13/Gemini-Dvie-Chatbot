import { describe, expect, it } from 'vitest';
import {
  assertAllowedModel,
  DEFAULT_MODEL_ID,
  isAllowedModel,
  listVerifiedModels,
} from '../src/ai/model-registry.js';
import { AppError } from '../src/errors/app-error.js';

describe('verified model registry', () => {
  it('exposes exactly 3 verified Free-Tier Flash models with expected default', () => {
    const models = listVerifiedModels();
    const ids = models.map((model) => model.id);

    expect(DEFAULT_MODEL_ID).toBe('models/gemini-3.5-flash-lite');
    expect(models).toHaveLength(3);
    expect(ids).toEqual([
      'models/gemini-3.5-flash-lite',
      'models/gemini-3-flash-preview',
      'models/gemini-3.1-flash-lite',
    ]);
    for (const id of ids) {
      expect(isAllowedModel(id)).toBe(true);
      expect(assertAllowedModel(id)).toBe(id);
    }
  });

  it('rejects deprecated, Pro-tier, and unknown model IDs with 400 VALIDATION_ERROR', () => {
    const blockedIds = [
      'models/gemini-2.5-flash',
      'models/gemini-pro-latest',
      'models/gemini-3.1-pro-preview',
      'models/unknown-model',
    ];

    for (const modelId of blockedIds) {
      expect(isAllowedModel(modelId)).toBe(false);
      expect(() => assertAllowedModel(modelId)).toThrow(AppError);
      try {
        assertAllowedModel(modelId);
      } catch (err) {
        const appErr = err as AppError;
        expect(appErr.httpStatus).toBe(400);
        expect(appErr.code).toBe('VALIDATION_ERROR');
        expect(appErr.retryable).toBe(false);
      }
    }
  });
});
