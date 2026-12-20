import type { Message } from '@gemini-clone/shared';
import type { AiTurn } from '../ai/ai-provider.js';

export const SYSTEM_INSTRUCTION =
  'You are a helpful, accurate, and concise AI assistant. Answer clearly using Markdown when helpful.';

export const MAX_CONTEXT_MESSAGES = 20;

export interface AssembledContext {
  readonly systemInstruction: string;
  readonly turns: AiTurn[];
}

export function assembleContext(messages: readonly Message[]): AssembledContext {
  const valid = messages.filter((msg) => msg.status !== 'error' && msg.content.trim().length > 0);
  const capped = valid.slice(-MAX_CONTEXT_MESSAGES);
  const turns: AiTurn[] = capped.map((msg) => ({
    role: msg.role,
    parts: [{ type: 'text', text: msg.content }],
  }));

  return { systemInstruction: SYSTEM_INSTRUCTION, turns };
}
