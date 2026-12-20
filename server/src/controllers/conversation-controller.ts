import type { ConversationListResponse, ConversationResponse } from '@gemini-clone/shared';
import type { Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import type { ConversationService } from '../services/conversation-service.js';

const idParamSchema = z.object({
  id: z.string().uuid(),
});

const createBodySchema = z.object({
  title: z.string().trim().min(1).max(60).optional(),
  modelId: z.string().trim().min(1).optional(),
});

const updateBodySchema = z
  .object({
    title: z.string().trim().min(1).max(60).optional(),
    modelId: z.string().trim().min(1).optional(),
  })
  .refine((data) => data.title !== undefined || data.modelId !== undefined, {
    message: 'At least one of title or modelId must be provided.',
  });

export interface ConversationHandlers {
  readonly list: RequestHandler;
  readonly create: RequestHandler;
  readonly getById: RequestHandler;
  readonly update: RequestHandler;
  readonly remove: RequestHandler;
}

export function createConversationController(service: ConversationService): ConversationHandlers {
  return {
    list(_req: Request, res: Response): void {
      const body: ConversationListResponse = { conversations: service.list() };
      res.status(200).json(body);
    },

    create(req: Request, res: Response): void {
      const parsed = createBodySchema.parse(req.body ?? {});
      const body: ConversationResponse = { conversation: service.create(parsed) };
      res.status(201).json(body);
    },

    getById(req: Request, res: Response): void {
      const { id } = idParamSchema.parse(req.params);
      res.status(200).json(service.getWithMessages(id));
    },

    update(req: Request, res: Response): void {
      const { id } = idParamSchema.parse(req.params);
      const parsed = updateBodySchema.parse(req.body ?? {});
      const body: ConversationResponse = { conversation: service.update(id, parsed) };
      res.status(200).json(body);
    },

    async remove(req: Request, res: Response): Promise<void> {
      const { id } = idParamSchema.parse(req.params);
      await service.delete(id);
      res.status(204).send();
    },
  };
}
