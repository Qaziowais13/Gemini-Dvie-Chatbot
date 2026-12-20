import {
  DEFAULT_MODEL_ID,
  type AllowedMimeType,
  type Attachment,
  type Message,
  type MessageRole,
} from '@gemini-clone/shared';

export const DEFAULT_ATTACHMENT_PROMPT = 'Analyze the attached file(s).';

export interface ChatErrorState {
  readonly message: string;
  readonly retryable: boolean;
}

export function createOptimisticMessage(
  conversationId: string,
  role: MessageRole,
  content: string,
  turnIndex: number,
  status: Message['status'],
  attachments: readonly Attachment[] = [],
): Message {
  return {
    id: `temp-${role}-${Date.now()}-${turnIndex}`,
    conversationId,
    role,
    content,
    thinking: null,
    status,
    modelId: role === 'model' ? DEFAULT_MODEL_ID : null,
    promptTokens: null,
    outputTokens: null,
    errorCode: null,
    turnIndex,
    createdAt: new Date().toISOString(),
    attachments,
  };
}

export function createTurnPair(
  conversationId: string,
  content: string,
  baseTurn: number,
  files: readonly File[] = [],
): readonly [Message, Message] {
  const userMsg = createOptimisticMessage(conversationId, 'user', content, baseTurn, 'completed');
  const optimisticAtts: Attachment[] = files.map((file, idx) => ({
    id: `temp-att-${Date.now()}-${idx}`,
    messageId: userMsg.id,
    originalName: file.name,
    mimeType: file.type as AllowedMimeType,
    byteSize: file.size,
    createdAt: userMsg.createdAt,
  }));
  const userWithAtts: Message = { ...userMsg, attachments: optimisticAtts };
  const aiMsg = createOptimisticMessage(conversationId, 'model', '', baseTurn + 1, 'streaming');
  return [userWithAtts, aiMsg];
}

export function replaceTrailingAssistant(prev: readonly Message[], next: Message): Message[] {
  return [...(prev[prev.length - 1]?.role === 'model' ? prev.slice(0, -1) : prev), next];
}

export function buildStreamUrl(convId: string, action: 'messages/stream' | 'regenerate'): string {
  return `/api/v1/conversations/${encodeURIComponent(convId)}/${action}`;
}

export function isAbortError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  return 'name' in err && (err as { name?: unknown }).name === 'AbortError';
}

export function extractErrorState(err: unknown): ChatErrorState {
  if (err instanceof Error && 'retryable' in err) {
    return {
      message: err.message,
      retryable: Boolean((err as { retryable?: unknown }).retryable),
    };
  }
  return {
    message: err instanceof Error ? err.message : 'Something went wrong. Please try again.',
    retryable: true,
  };
}
