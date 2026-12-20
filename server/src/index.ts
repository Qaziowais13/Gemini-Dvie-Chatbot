import { DEFAULT_MODEL_ID, type VerifiedModelId } from '@gemini-clone/shared';

export const SERVER_NAME = 'gemini-clone-server';

export function getDefaultModelId(): VerifiedModelId {
  return DEFAULT_MODEL_ID;
}
