import type {
  AllowedMimeType,
  Attachment,
  Conversation,
  Message,
  MessageRole,
  MessageStatus,
  VerifiedModelId,
} from '@gemini-clone/shared';
import type { SQLOutputValue } from 'node:sqlite';

export type SqlRow = Record<string, SQLOutputValue>;

function str(value: SQLOutputValue | undefined): string {
  return typeof value === 'string' ? value : '';
}

function nullableStr(value: SQLOutputValue | undefined): string | null {
  return typeof value === 'string' ? value : null;
}

function num(value: SQLOutputValue | undefined): number {
  return typeof value === 'number' ? value : Number(value ?? 0);
}

function nullableNum(value: SQLOutputValue | undefined): number | null {
  if (value === null || value === undefined) return null;
  return typeof value === 'number' ? value : Number(value);
}

export function mapConversationRow(row: SqlRow): Conversation {
  return {
    id: str(row.id),
    title: str(row.title),
    modelId: str(row.model_id) as VerifiedModelId,
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
  };
}

export function mapMessageRow(row: SqlRow): Message {
  const modelId = nullableStr(row.model_id);
  return {
    id: str(row.id),
    conversationId: str(row.conversation_id),
    role: str(row.role) as MessageRole,
    content: str(row.content),
    thinking: nullableStr(row.thinking),
    status: str(row.status) as MessageStatus,
    modelId: modelId as VerifiedModelId | null,
    promptTokens: nullableNum(row.prompt_tokens),
    outputTokens: nullableNum(row.output_tokens),
    errorCode: nullableStr(row.error_code),
    turnIndex: num(row.turn_index),
    createdAt: str(row.created_at),
    attachments: [],
  };
}

export function mapAttachmentRow(row: SqlRow): Attachment {
  return {
    id: str(row.id),
    messageId: str(row.message_id),
    originalName: str(row.original_name),
    mimeType: str(row.mime_type) as AllowedMimeType,
    byteSize: num(row.byte_size),
    createdAt: str(row.created_at),
  };
}
