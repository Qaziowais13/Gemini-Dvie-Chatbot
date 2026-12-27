import type { Message } from '@gemini-clone/shared';

export interface ActiveUiError {
  readonly message: string;
  readonly retryable: boolean;
}

export function deriveActiveError(
  chatError: ActiveUiError | null,
  fileError: string | null,
  convError: string | null,
): ActiveUiError | null {
  if (chatError) return chatError;
  if (fileError) return { message: fileError, retryable: false };
  if (convError) return { message: convError, retryable: false };
  return null;
}

export function hasModelStreamDelta(messages: readonly Message[], isStreaming: boolean): boolean {
  const lastMsg = messages[messages.length - 1];
  return (
    isStreaming &&
    lastMsg?.role === 'model' &&
    (lastMsg.content.length > 0 || Boolean(lastMsg.thinking))
  );
}

export function findLatestModelMessageId(messages: readonly Message[]): string | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg && msg.role === 'model' && msg.status !== 'error' && !msg.id.startsWith('temp-')) {
      return msg.id;
    }
  }
  return null;
}
