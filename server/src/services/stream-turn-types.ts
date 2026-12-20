import type { SseEventMap, SseEventName, VerifiedModelId } from '@gemini-clone/shared';
import type { IAiProvider } from '../ai/ai-provider.js';
import type { ILogger } from '../config/logger.js';
import type {
  IAttachmentRepo,
  IConversationRepo,
  IMessageRepo,
} from '../repositories/interfaces.js';
import type { IUploadStore } from '../storage/upload-store.js';
import type { ITitleService } from './title-service.js';

export type SseEmitFn = <K extends SseEventName>(event: K, payload: SseEventMap[K]) => void;

export interface StreamRunnerDeps {
  readonly aiProvider: IAiProvider;
  readonly conversationRepo: IConversationRepo;
  readonly messageRepo: IMessageRepo;
  readonly attachmentRepo?: IAttachmentRepo;
  readonly uploadStore?: IUploadStore;
  readonly logger: ILogger;
  readonly titleService?: ITitleService;
}

export interface RunStreamTurnParams {
  readonly conversationId: string;
  readonly userMessageId: string;
  readonly modelId: VerifiedModelId;
  readonly turnIndex: number;
  readonly autoTitlePrompt?: string;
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

export async function maybeApplyAutoTitle(
  deps: StreamRunnerDeps,
  params: RunStreamTurnParams,
): Promise<void> {
  if (!params.autoTitlePrompt || !deps.titleService || params.signal?.aborted) {
    return;
  }
  try {
    const title = await deps.titleService.generateSafeTitle(params.autoTitlePrompt, params.signal);
    if (params.signal?.aborted) {
      return;
    }
    deps.conversationRepo.update(params.conversationId, { title });
    params.emit('title', { conversationId: params.conversationId, title });
  } catch (err) {
    deps.logger.warn('Auto-title persistence skipped after error', {
      conversationId: params.conversationId,
      cause: err,
    });
  }
}
