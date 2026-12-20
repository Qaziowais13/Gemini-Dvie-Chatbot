import type { ModelInfo } from '@gemini-clone/shared';
import type {
  AiChatRequest,
  AiJsonRequest,
  AiStreamChunk,
  IAiProvider,
} from '../../src/ai/ai-provider.js';
import { listVerifiedModels } from '../../src/ai/model-registry.js';

export interface ScriptedStreamBehavior {
  readonly chunks?: readonly AiStreamChunk[];
  readonly throwAfterChunk?: number;
  readonly errorToThrow?: unknown;
  readonly onBeforeChunk?: (index: number, signal?: AbortSignal) => void;
}

export interface ScriptedTitleBehavior {
  readonly title?: string;
  readonly errorToThrow?: unknown;
}

export interface ScriptedJsonBehavior {
  readonly json?: string;
  readonly errorToThrow?: unknown;
}

export class FakeAiProvider implements IAiProvider {
  public readonly calls: AiChatRequest[] = [];
  public readonly titleCalls: string[] = [];
  public readonly jsonCalls: AiJsonRequest[] = [];
  private readonly queue: ScriptedStreamBehavior[];
  private readonly fallback: ScriptedStreamBehavior;
  private titleBehavior: ScriptedTitleBehavior;
  private jsonBehavior: ScriptedJsonBehavior = {};

  public constructor(
    behaviors: readonly ScriptedStreamBehavior[] = [
      { chunks: [{ deltaText: 'Hello', tokenCount: 5 }] },
    ],
    titleBehavior: ScriptedTitleBehavior = {},
  ) {
    this.queue = [...behaviors];
    this.fallback = behaviors[behaviors.length - 1] ?? {
      chunks: [{ deltaText: 'Default reply', tokenCount: 5 }],
    };
    this.titleBehavior = titleBehavior;
  }

  public enqueue(behavior: ScriptedStreamBehavior): void {
    this.queue.push(behavior);
  }

  public setTitleBehavior(behavior: ScriptedTitleBehavior): void {
    this.titleBehavior = behavior;
  }

  public setJsonBehavior(behavior: ScriptedJsonBehavior): void {
    this.jsonBehavior = behavior;
  }

  public listVerifiedModels(): ModelInfo[] {
    return listVerifiedModels();
  }

  public async *streamChat(
    request: AiChatRequest,
    signal?: AbortSignal,
  ): AsyncIterable<AiStreamChunk> {
    this.calls.push(request);
    const behavior = this.queue.shift() ?? this.fallback;
    const chunks = behavior.chunks ?? [];
    for (let i = 0; i < chunks.length; i += 1) {
      behavior.onBeforeChunk?.(i, signal);
      if (signal?.aborted) return;
      const chunk = chunks[i];
      if (chunk !== undefined) yield chunk;
      if (behavior.throwAfterChunk === i && behavior.errorToThrow !== undefined) {
        throw behavior.errorToThrow;
      }
    }
    if (behavior.throwAfterChunk === undefined && behavior.errorToThrow !== undefined) {
      throw behavior.errorToThrow;
    }
  }

  public async generateTitle(prompt: string): Promise<string> {
    this.titleCalls.push(prompt);
    if (this.titleBehavior.errorToThrow !== undefined) throw this.titleBehavior.errorToThrow;
    return this.titleBehavior.title ?? (prompt.slice(0, 30).trim() || 'Generated Title');
  }

  public async generateStructuredJson(request: AiJsonRequest): Promise<string> {
    this.jsonCalls.push(request);
    if (this.jsonBehavior.errorToThrow !== undefined) throw this.jsonBehavior.errorToThrow;
    return this.jsonBehavior.json ?? '';
  }
}
