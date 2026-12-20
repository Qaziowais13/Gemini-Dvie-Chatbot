import type { SavedMessageVisual, VisualPlan } from '@gemini-clone/shared';

export interface IVisualRepo {
  save(messageId: string, plan: VisualPlan, createdAt?: string): SavedMessageVisual;
  findByMessageId(messageId: string): SavedMessageVisual | null;
  listByConversationId(conversationId: string): SavedMessageVisual[];
}
