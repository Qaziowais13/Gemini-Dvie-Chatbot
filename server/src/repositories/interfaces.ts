import type {
  AllowedMimeType,
  Attachment,
  Conversation,
  Message,
  MessageRole,
  MessageStatus,
  VerifiedModelId,
} from '@gemini-clone/shared';

export interface CreateConversationInput {
  readonly id?: string;
  readonly title?: string;
  readonly modelId: VerifiedModelId;
  readonly now?: string;
}

export interface UpdateConversationInput {
  readonly title?: string;
  readonly modelId?: VerifiedModelId;
  readonly updatedAt?: string;
}

export interface CreateMessageInput {
  readonly id?: string;
  readonly conversationId: string;
  readonly role: MessageRole;
  readonly content: string;
  readonly thinking?: string | null;
  readonly status?: MessageStatus;
  readonly modelId?: VerifiedModelId | null;
  readonly promptTokens?: number | null;
  readonly outputTokens?: number | null;
  readonly errorCode?: string | null;
  readonly turnIndex: number;
  readonly createdAt?: string;
}

export interface UpdateMessageInput {
  readonly content: string;
  readonly status: MessageStatus;
  readonly promptTokens?: number | null;
  readonly outputTokens?: number | null;
  readonly errorCode?: string | null;
}

export interface CreateAttachmentInput {
  readonly id?: string;
  readonly messageId: string;
  readonly originalName: string;
  readonly storedName: string;
  readonly mimeType: AllowedMimeType;
  readonly byteSize: number;
  readonly createdAt?: string;
}

export interface StoredAttachmentRecord {
  readonly id: string;
  readonly messageId: string;
  readonly storedName: string;
  readonly mimeType: AllowedMimeType;
}

export interface IConversationRepo {
  create(input: CreateConversationInput): Conversation;
  list(limit?: number): Conversation[];
  findById(id: string): Conversation | null;
  update(id: string, input: UpdateConversationInput): Conversation | null;
  touchUpdatedAt(id: string, timestamp?: string): void;
  deleteById(id: string): boolean;
}

export interface IMessageRepo {
  create(input: CreateMessageInput): Message;
  listByConversation(conversationId: string): Message[];
  listRecentContext(conversationId: string, limit?: number): Message[];
  updateContentAndStatus(id: string, input: UpdateMessageInput): Message | null;
  findLatestByRole(conversationId: string, role: MessageRole): Message | null;
  deleteById(id: string): boolean;
}

export interface IAttachmentRepo {
  create(input: CreateAttachmentInput): Attachment;
  listByMessageIds(messageIds: readonly string[]): Map<string, Attachment[]>;
  listStoredByMessageIds(messageIds: readonly string[]): Map<string, StoredAttachmentRecord[]>;
  listStoredNamesByConversation(conversationId: string): string[];
}
