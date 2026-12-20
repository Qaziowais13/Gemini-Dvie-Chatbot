import { assertAllowedModel } from '../ai/model-registry.js';
import { badRequestError, notFoundError } from '../errors/app-error.js';
import { runStreamTurn, type SseEmitFn, type StreamRunnerDeps } from './stream-turn-runner.js';

export interface HandleRegenerateInput {
  readonly conversationId: string;
  readonly modelId?: string;
  readonly signal?: AbortSignal;
  readonly beginStream?: () => void;
  readonly emit: SseEmitFn;
}

export class RegenerateService {
  private readonly deps: StreamRunnerDeps;

  public constructor(deps: StreamRunnerDeps) {
    this.deps = deps;
  }

  public async handleRegenerate(input: HandleRegenerateInput): Promise<void> {
    const conversation = this.deps.conversationRepo.findById(input.conversationId);
    if (!conversation) {
      throw notFoundError('Conversation not found.');
    }

    const resolvedModelId = assertAllowedModel(input.modelId ?? conversation.modelId);
    const latestUser = this.deps.messageRepo.findLatestByRole(input.conversationId, 'user');
    if (!latestUser) {
      throw badRequestError('No user message available to regenerate.', 'VALIDATION_ERROR');
    }

    const latestModel = this.deps.messageRepo.findLatestByRole(input.conversationId, 'model');
    if (latestModel && latestModel.turnIndex > latestUser.turnIndex) {
      this.deps.messageRepo.deleteById(latestModel.id);
    }

    input.beginStream?.();
    await runStreamTurn(this.deps, {
      conversationId: input.conversationId,
      userMessageId: latestUser.id,
      modelId: resolvedModelId,
      turnIndex: latestUser.turnIndex + 1,
      signal: input.signal,
      emit: input.emit,
    });
  }
}
