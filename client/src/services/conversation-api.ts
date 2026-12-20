import type {
  Conversation,
  ConversationDetailResponse,
  ConversationListResponse,
  ConversationResponse,
  CreateConversationRequest,
  UpdateConversationRequest,
} from '@gemini-clone/shared';
import { apiFetchJson } from './http-client';

const BASE = '/api/v1/conversations';

export async function listConversations(): Promise<Conversation[]> {
  const data = await apiFetchJson<ConversationListResponse>(BASE);
  return [...data.conversations];
}

export async function createConversation(
  input: CreateConversationRequest = {},
): Promise<Conversation> {
  const data = await apiFetchJson<ConversationResponse>(BASE, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.conversation;
}

export async function getConversation(id: string): Promise<ConversationDetailResponse> {
  return apiFetchJson<ConversationDetailResponse>(`${BASE}/${encodeURIComponent(id)}`);
}

export async function updateConversation(
  id: string,
  input: UpdateConversationRequest,
): Promise<Conversation> {
  const data = await apiFetchJson<ConversationResponse>(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return data.conversation;
}

export async function deleteConversation(id: string): Promise<void> {
  await apiFetchJson<void>(`${BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
