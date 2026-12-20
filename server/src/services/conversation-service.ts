import type { Conversation, ConversationDetailResponse, Message } from '@gemini-clone/shared';
import { assertAllowedModel, DEFAULT_MODEL_ID } from '../ai/model-registry.js';
import { badRequestError, notFoundError } from '../errors/app-error.js';
import type {
  IAttachmentRepo,
  IConversationRepo,
  IMessageRepo,
} from '../repositories/interfaces.js';
import type { IUploadStore } from '../storage/upload-store.js';

export interface ConversationServiceDeps {
  readonly conversationRepo: IConversationRepo;
  readonly messageRepo: IMessageRepo;
  readonly attachmentRepo: IAttachmentRepo;
  readonly uploadStore: IUploadStore;
}

function validateTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (trimmed.length < 1 || trimmed.length > 60) {
    throw badRequestError('Title must be between 1 and 60 characters.', 'VALIDATION_ERROR');
  }
  return trimmed;
}

export class ConversationService {
  private readonly conversationRepo: IConversationRepo;
  private readonly messageRepo: IMessageRepo;
  private readonly attachmentRepo: IAttachmentRepo;
  private readonly uploadStore: IUploadStore;

  public constructor(deps: ConversationServiceDeps) {
    this.conversationRepo = deps.conversationRepo;
    this.messageRepo = deps.messageRepo;
    this.attachmentRepo = deps.attachmentRepo;
    this.uploadStore = deps.uploadStore;
  }

  public create(input?: { title?: string; modelId?: string }): Conversation {
    const modelId = assertAllowedModel(input?.modelId ?? DEFAULT_MODEL_ID);
    const title = input?.title !== undefined ? validateTitle(input.title) : 'New chat';
    return this.conversationRepo.create({ title, modelId });
  }

  public list(): Conversation[] {
    return this.conversationRepo.list();
  }

  public getWithMessages(id: string): ConversationDetailResponse {
    const conversation = this.conversationRepo.findById(id);
    if (!conversation) {
      throw notFoundError('Conversation not found.');
    }

    const rawMessages = this.messageRepo.listByConversation(id);
    const attachmentsByMsg = this.attachmentRepo.listByMessageIds(rawMessages.map((m) => m.id));
    const messages: Message[] = rawMessages.map((msg) => ({
      ...msg,
      attachments: attachmentsByMsg.get(msg.id) ?? [],
    }));
    return { conversation, messages };
  }

  public update(id: string, input: { title?: string; modelId?: string }): Conversation {
    if (input.title === undefined && input.modelId === undefined) {
      throw badRequestError('Provide at least one field to update.', 'VALIDATION_ERROR');
    }
    const existing = this.conversationRepo.findById(id);
    if (!existing) {
      throw notFoundError('Conversation not found.');
    }

    const title = input.title !== undefined ? validateTitle(input.title) : undefined;
    const modelId = input.modelId !== undefined ? assertAllowedModel(input.modelId) : undefined;
    const updated = this.conversationRepo.update(id, { title, modelId });
    if (!updated) {
      throw notFoundError('Conversation not found.');
    }
    return updated;
  }

  public async delete(id: string): Promise<void> {
    const existing = this.conversationRepo.findById(id);
    if (!existing) {
      throw notFoundError('Conversation not found.');
    }
    const storedNames = this.attachmentRepo.listStoredNamesByConversation(id);
    this.conversationRepo.deleteById(id);
    await this.uploadStore.deleteFiles(storedNames);
  }
}
