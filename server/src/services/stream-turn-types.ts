import type { DvieMode, SseEventMap, SseEventName, VerifiedModelId } from '@gemini-clone/shared';
import type { IAiProvider } from '../ai/ai-provider.js';
import type { ILogger } from '../config/logger.js';
import type { IDvieService } from '../dvie/dvie-service.js';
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
  readonly dvieService?: IDvieService;
}

export interface RunStreamTurnParams {
  readonly conversationId: string;
  readonly userMessageId: string;
  readonly modelId: VerifiedModelId;
  readonly turnIndex: number;
  readonly autoTitlePrompt?: string;
  readonly userPrompt?: string;
  readonly dvieMode?: DvieMode;
  readonly signal?: AbortSignal;
  readonly emit: SseEmitFn;
}

export interface StreamAccumulation {
  content: string;
  thinking: string;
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
    thinking: acc.thinking.trim().length > 0 ? acc.thinking : null,
    status,
    modelId: params.modelId,
    promptTokens: acc.promptTokens,
    outputTokens: acc.outputTokens,
    errorCode,
    turnIndex: params.turnIndex,
  });
  deps.conversationRepo.touchUpdatedAt(params.conversationId);
}
