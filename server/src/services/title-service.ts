import type { IAiProvider } from '../ai/ai-provider.js';
import type { ILogger } from '../config/logger.js';

export const MAX_TITLE_LENGTH = 60;
export const FALLBACK_DEFAULT_TITLE = 'New Chat';

export interface ITitleService {
  generateSafeTitle(prompt: string, signal?: AbortSignal): Promise<string>;
}

export interface TitleServiceDeps {
  readonly aiProvider: IAiProvider;
  readonly logger: ILogger;
}

export function isDefaultConversationTitle(title: string): boolean {
  return title.trim().toLowerCase() === 'new chat';
}

export function sanitizeTitleText(raw: string): string {
  const cleaned = raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[`*_~#>]+/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .trim();

  if (cleaned.length <= MAX_TITLE_LENGTH) {
    return cleaned;
  }
  return cleaned.slice(0, MAX_TITLE_LENGTH).trim();
}

export function buildFallbackTitle(prompt: string): string {
  const sanitized = sanitizeTitleText(prompt);
  return sanitized.length > 0 ? sanitized : FALLBACK_DEFAULT_TITLE;
}

export class TitleService implements ITitleService {
  private readonly aiProvider: IAiProvider;
  private readonly logger: ILogger;

  public constructor(deps: TitleServiceDeps) {
    this.aiProvider = deps.aiProvider;
    this.logger = deps.logger;
  }

  public async generateSafeTitle(prompt: string, signal?: AbortSignal): Promise<string> {
    if (signal?.aborted) {
      return buildFallbackTitle(prompt);
    }

    try {
      const generated = await this.aiProvider.generateTitle(prompt, signal);
      const sanitized = sanitizeTitleText(generated);
      return sanitized.length > 0 ? sanitized : buildFallbackTitle(prompt);
    } catch (err) {
      this.logger.warn('Auto-title generation failed; applying fallback title', { cause: err });
      return buildFallbackTitle(prompt);
    }
  }
}
