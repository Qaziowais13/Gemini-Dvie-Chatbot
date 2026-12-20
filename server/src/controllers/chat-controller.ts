import type { Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../errors/app-error.js';
import type { ChatOrchestrator } from '../services/chat-orchestrator.js';
import type { RegenerateService } from '../services/regenerate-service.js';
import type { RawUploadedFile } from '../storage/file-validator.js';
import { runWithSseLifecycle } from './sse-writer.js';

const idParamSchema = z.object({ id: z.string().uuid() });

const streamBodySchema = z.object({
  content: z.string().max(32000).optional().default(''),
  modelId: z.string().trim().min(1).optional(),
  dvieMode: z.enum(['auto', 'explore', 'off']).optional(),
});

const regenerateBodySchema = z.object({
  modelId: z.string().trim().min(1).optional(),
});

export interface ChatControllerDeps {
  readonly chatOrchestrator?: ChatOrchestrator;
  readonly regenerateService?: RegenerateService;
}

export interface ChatHandlers {
  readonly streamMessage: RequestHandler;
  readonly regenerate: RequestHandler;
}

function requireService<T>(service: T | undefined): T {
  if (!service) {
    throw new AppError(
      503,
      'UPSTREAM_ERROR',
      'AI provider is not configured on this server.',
      false,
    );
  }
  return service;
}

function extractUploadedFiles(req: Request): RawUploadedFile[] {
  if (!Array.isArray(req.files)) return [];
  return req.files.map((file) => ({
    originalName: file.originalname,
    mimeType: file.mimetype,
    buffer: file.buffer,
  }));
}

export function createChatController(deps: ChatControllerDeps): ChatHandlers {
  return {
    async streamMessage(req: Request, res: Response): Promise<void> {
      const { id } = idParamSchema.parse(req.params);
      const body = streamBodySchema.parse(req.body ?? {});
      const files = extractUploadedFiles(req);
      const orchestrator = requireService(deps.chatOrchestrator);
      await runWithSseLifecycle(res, ({ signal, beginStream, emit }) =>
        orchestrator.handleStreamTurn({
          conversationId: id,
          content: body.content,
          modelId: body.modelId,
          dvieMode: body.dvieMode,
          files,
          signal,
          beginStream,
          emit,
        }),
      );
    },

    async regenerate(req: Request, res: Response): Promise<void> {
      const { id } = idParamSchema.parse(req.params);
      const body = regenerateBodySchema.parse(req.body ?? {});
      const service = requireService(deps.regenerateService);
      await runWithSseLifecycle(res, ({ signal, beginStream, emit }) =>
        service.handleRegenerate({
          conversationId: id,
          modelId: body.modelId,
          signal,
          beginStream,
          emit,
        }),
      );
    },
  };
}
