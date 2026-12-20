import type { Message } from '@gemini-clone/shared';
import type { AiContentPart, AiInlineDataPart, AiTurn } from '../ai/ai-provider.js';

export const SYSTEM_INSTRUCTION =
  'You are a helpful, accurate, and concise AI assistant. Answer clearly using Markdown when helpful. This application includes a built-in interactive Visual Workspace side panel that automatically renders structured diagrams alongside your reply when users ask for diagrams, flows, hierarchies, or architectures—provide a clear structured Markdown explanation instead of generating raw HTML/JS dashboard pages or claiming visuals cannot be shown.';

export const MAX_CONTEXT_MESSAGES = 20;

export interface AssembledContext {
  readonly systemInstruction: string;
  readonly turns: AiTurn[];
}

export function assembleContext(
  messages: readonly Message[],
  attachmentsByMsg?: ReadonlyMap<string, readonly AiInlineDataPart[]>,
): AssembledContext {
  const valid = messages.filter((msg) => {
    if (msg.status === 'error') return false;
    const hasText = msg.content.trim().length > 0;
    const hasAttachments = (attachmentsByMsg?.get(msg.id)?.length ?? 0) > 0;
    return hasText || hasAttachments;
  });

  const capped = valid.slice(-MAX_CONTEXT_MESSAGES);
  const turns: AiTurn[] = capped.map((msg) => {
    const parts: AiContentPart[] = [];
    if (msg.content.trim().length > 0) {
      parts.push({ type: 'text', text: msg.content });
    }
    const inlineParts = attachmentsByMsg?.get(msg.id) ?? [];
    for (const inlinePart of inlineParts) {
      parts.push(inlinePart);
    }
    return { role: msg.role, parts };
  });

  return { systemInstruction: SYSTEM_INSTRUCTION, turns };
}
