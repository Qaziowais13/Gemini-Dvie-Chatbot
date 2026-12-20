import type { ConversationVisualsResponse, SelfArchitectureResponse } from '@gemini-clone/shared';
import { apiFetchJson } from '../../services/http-client';

export function fetchConversationVisuals(
  conversationId: string,
): Promise<ConversationVisualsResponse> {
  return apiFetchJson<ConversationVisualsResponse>(
    `/api/v1/conversations/${encodeURIComponent(conversationId)}/visuals`,
  );
}

export function fetchSelfArchitecture(): Promise<SelfArchitectureResponse> {
  return apiFetchJson<SelfArchitectureResponse>('/api/v1/dvie/self-architecture');
}
