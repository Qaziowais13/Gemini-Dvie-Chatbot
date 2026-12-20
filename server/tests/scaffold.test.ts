import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID, VERIFIED_MODELS } from '@gemini-clone/shared';
import { SERVER_NAME, getDefaultModelId } from '../src/index.js';

describe('server workspace scaffold', () => {
  it('resolves @gemini-clone/shared and exposes server placeholder', () => {
    expect(SERVER_NAME).toBe('gemini-clone-server');
    expect(getDefaultModelId()).toBe(DEFAULT_MODEL_ID);
    expect(VERIFIED_MODELS.length).toBe(3);
  });
});
