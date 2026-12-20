import type { SseEventMap, SseEventName, VerifiedModelId } from '@gemini-clone/shared';
import type { IAiProvider } from '../ai/ai-provider.js';
import type { ILogger } from '../config/logger.js';
import type { IConversationRepo, IMessageRepo } from '../repositories/interfaces.js';

export type SseEmitFn = <K extends SseEventName>(event: K, payload: SseEventMap[K]) => void;

export interface StreamRunnerDeps {
  readonly aiProvider: IAiProvider;
  readonly conversationRepo: IConversationRepo;
  readonly messageRepo: IMessageRepo;
  readonly logger: ILogger;
}

export interface RunStreamTurnParams {
  readonly conversationId: string;
  readonly userMessageId: string;
  readonly modelId: VerifiedModelId;
  readonly turnIndex: number;
  readonly signal?: AbortSignal;
  readonly emit: SseEmitFn;
}

export interface StreamAccumulation {
  content: string;
  tokenCount: number | null;
  promptTokens: number | null;
  outputTokens: number | null;
}

export function persistAssistantReply(
  deps: StreamRunnerDeps,
  params: RunStreamTurnParams,
  assistantMessageId: string,
  acc: StreamAccumulation,
  status: 'completed' | 'stopped',
  errorCode: string | null,
): void {
  deps.messageRepo.create({
    id: assistantMessageId,
    conversationId: params.conversationId,
    role: 'model',
    content: acc.content,
    status,
    modelId: params.modelId,
    promptTokens: acc.promptTokens,
    outputTokens: acc.outputTokens,
    errorCode,
    turnIndex: params.turnIndex,
  });
  deps.conversationRepo.touchUpdatedAt(params.conversationId);
}
