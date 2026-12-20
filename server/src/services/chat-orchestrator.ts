import type { DvieMode } from '@gemini-clone/shared';
import { assertAllowedModel } from '../ai/model-registry.js';
import { AppError, badRequestError, notFoundError } from '../errors/app-error.js';
import { validateUploadedFiles, type RawUploadedFile } from '../storage/file-validator.js';
import { persistValidatedUploads } from './attachment-loader.js';
import { runStreamTurn, type SseEmitFn, type StreamRunnerDeps } from './stream-turn-runner.js';
import { isDefaultConversationTitle } from './title-service.js';

export const DEFAULT_ATTACHMENT_PROMPT = 'Analyze the attached file(s).';

export interface HandleStreamTurnInput {
  readonly conversationId: string;
  readonly content: string;
  readonly modelId?: string;
  readonly dvieMode?: DvieMode;
  readonly files?: readonly RawUploadedFile[];
  readonly signal?: AbortSignal;
  readonly beginStream?: () => void;
  readonly emit: SseEmitFn;
}

export class ChatOrchestrator {
  private readonly deps: StreamRunnerDeps;

  public constructor(deps: StreamRunnerDeps) {
    this.deps = deps;
  }

  public async handleStreamTurn(input: HandleStreamTurnInput): Promise<void> {
    const validatedFiles = validateUploadedFiles(input.files ?? []);
    const rawTrimmed = input.content.trim();
    const content = rawTrimmed || (validatedFiles.length > 0 ? DEFAULT_ATTACHMENT_PROMPT : '');
    if (content.length === 0) {
      throw badRequestError('Message content must not be empty.', 'VALIDATION_ERROR');
    }

    const conversation = this.deps.conversationRepo.findById(input.conversationId);
    if (!conversation) {
      throw notFoundError('Conversation not found.');
    }

    const resolvedModelId = assertAllowedModel(input.modelId ?? conversation.modelId);
    const existing = this.deps.messageRepo.listByConversation(input.conversationId);
    const priorUserCount = existing.filter((m) => m.role === 'user').length;
    const shouldAutoTitle = priorUserCount === 0 && isDefaultConversationTitle(conversation.title);
    const lastTurn = existing.length === 0 ? -1 : (existing[existing.length - 1]?.turnIndex ?? -1);
    const userTurnIndex = lastTurn + 1;

    if (validatedFiles.length > 0 && (!this.deps.uploadStore || !this.deps.attachmentRepo)) {
      throw new AppError(
        500,
        'INTERNAL_ERROR',
        'File attachment storage is not configured.',
        false,
      );
    }

    const userMsg = this.deps.messageRepo.create({
      conversationId: input.conversationId,
      role: 'user',
      content,
      status: 'completed',
      turnIndex: userTurnIndex,
    });

    if (validatedFiles.length > 0 && this.deps.uploadStore && this.deps.attachmentRepo) {
      try {
        await persistValidatedUploads(
          userMsg.id,
          validatedFiles,
          this.deps.uploadStore,
          this.deps.attachmentRepo,
        );
      } catch (err) {
        this.deps.messageRepo.deleteById(userMsg.id);
        throw err;
      }
    }

    input.beginStream?.();
    await runStreamTurn(this.deps, {
      conversationId: input.conversationId,
      userMessageId: userMsg.id,
      modelId: resolvedModelId,
      turnIndex: userTurnIndex + 1,
      autoTitlePrompt: shouldAutoTitle ? content : undefined,
      userPrompt: content,
      dvieMode: input.dvieMode,
      signal: input.signal,
      emit: input.emit,
    });
  }
}
