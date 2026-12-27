import type {
  ConversationVisuals3dResponse,
  GenerateScene3dRequest,
  GenerateScene3dResponse,
} from '@gemini-clone/shared';
import { apiFetchJson } from '../../services/http-client';

export function fetchConversationVisuals3d(
  conversationId: string,
): Promise<ConversationVisuals3dResponse> {
  return apiFetchJson<ConversationVisuals3dResponse>(
    `/api/v1/conversations/${encodeURIComponent(conversationId)}/visuals-3d`,
  );
}

export function generateScene3d(
  conversationId: string,
  messageId: string,
  body: GenerateScene3dRequest = {},
): Promise<GenerateScene3dResponse> {
  return apiFetchJson<GenerateScene3dResponse>(
    `/api/v1/conversations/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}/visual-3d`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );
}
