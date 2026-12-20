import type { ModelsResponse } from '@gemini-clone/shared';
import { apiFetchJson } from './http-client';

export async function fetchModels(): Promise<ModelsResponse> {
  return apiFetchJson<ModelsResponse>('/api/v1/models');
}
