import type { GenerateScene3dResponse, Message, SavedMessageVisual3d } from '@gemini-clone/shared';
import { assertAllowedModel } from '../ai/model-registry.js';
import { AppError, notFoundError } from '../errors/app-error.js';
import type { IConversationRepo, IMessageRepo } from '../repositories/interfaces.js';
import type { IScene3dPlannerService } from './scene3d-planner-service.js';
import type { IVisual3dRepo } from './visual-3d-interfaces.js';

export interface Scene3dServiceDeps {
  readonly conversationRepo: IConversationRepo;
  readonly messageRepo: IMessageRepo;
  readonly visual3dRepo: IVisual3dRepo;
  readonly planner?: IScene3dPlannerService;
}

export interface GenerateForMessageInput {
  readonly conversationId: string;
  readonly messageId: string;
  readonly force?: boolean;
  readonly modelId?: string;
  readonly signal?: AbortSignal;
}

export interface IScene3dService {
  listByConversation(conversationId: string): SavedMessageVisual3d[];
  generateForMessage(input: GenerateForMessageInput): Promise<GenerateScene3dResponse>;
}

function findPrecedingUserPrompt(messages: readonly Message[], targetIdx: number): string {
  for (let i = targetIdx - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg && msg.role === 'user' && msg.content.trim()) {
      return msg.content;
    }
  }
  return messages[targetIdx]?.content.slice(0, 300) ?? 'Interactive 3D diagram';
}

export class Scene3dService implements IScene3dService {
  private readonly deps: Scene3dServiceDeps;

  public constructor(deps: Scene3dServiceDeps) {
    this.deps = deps;
  }

  public listByConversation(conversationId: string): SavedMessageVisual3d[] {
    const conv = this.deps.conversationRepo.findById(conversationId);
    if (!conv) {
      throw notFoundError('Conversation not found.');
    }
    return this.deps.visual3dRepo.listByConversationId(conversationId);
  }

  public async generateForMessage(
    input: GenerateForMessageInput,
  ): Promise<GenerateScene3dResponse> {
    const conv = this.deps.conversationRepo.findById(input.conversationId);
    if (!conv) {
      throw notFoundError('Conversation not found.');
    }

    const messages = this.deps.messageRepo.listByConversation(input.conversationId);
    const targetIdx = messages.findIndex((m) => m.id === input.messageId);
    const targetMsg = targetIdx >= 0 ? messages[targetIdx] : undefined;
    if (!targetMsg) {
      throw notFoundError('Message not found in conversation.');
    }

    if (!input.force) {
      const existing = this.deps.visual3dRepo.findByMessageId(input.messageId);
      if (existing) {
        return { visual3d: existing, cached: true };
      }
    }

    if (!this.deps.planner) {
      throw new AppError(503, 'UPSTREAM_ERROR', 'AI provider is not configured.', false);
    }

    const modelId = input.modelId ? assertAllowedModel(input.modelId) : conv.modelId;
    const userPrompt = findPrecedingUserPrompt(messages, targetIdx);
    const scene = await this.deps.planner.generateScene(
      { userPrompt, assistantReply: targetMsg.content, modelId },
      input.signal,
    );
    const visual3d = this.deps.visual3dRepo.save(input.messageId, scene);
    return { visual3d, cached: false };
  }
}
