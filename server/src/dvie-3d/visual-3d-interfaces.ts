import type { SavedMessageVisual3d, Scene3dPlan } from '@gemini-clone/shared';

export interface IVisual3dRepo {
  save(messageId: string, scene: Scene3dPlan): SavedMessageVisual3d;
  findByMessageId(messageId: string): SavedMessageVisual3d | null;
  listByConversationId(conversationId: string): SavedMessageVisual3d[];
}
