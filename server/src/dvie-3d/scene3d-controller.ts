import type { ConversationVisuals3dResponse } from '@gemini-clone/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { notFoundError } from '../errors/app-error.js';
import type { IScene3dService } from './scene3d-service.js';

const convParamSchema = z.object({ id: z.string().uuid() });
const msgParamSchema = z.object({ id: z.string().uuid(), messageId: z.string().uuid() });
const generateBodySchema = z
  .object({
    force: z.boolean().optional(),
    modelId: z.string().min(1).max(120).optional(),
  })
  .optional();

export interface Scene3dHandlers {
  readonly listConversationVisuals3d: RequestHandler;
  readonly generateMessageVisual3d: RequestHandler;
}

export function createScene3dController(service?: IScene3dService): Scene3dHandlers {
  return {
    listConversationVisuals3d(req: Request, res: Response): void {
      const { id } = convParamSchema.parse(req.params);
      if (!service) {
        throw notFoundError('3D visual service is not configured.');
      }
      const visuals3d = service.listByConversation(id);
      const body: ConversationVisuals3dResponse = { visuals3d };
      res.status(200).json(body);
    },

    async generateMessageVisual3d(req: Request, res: Response, next: NextFunction): Promise<void> {
      try {
        const { id, messageId } = msgParamSchema.parse(req.params);
        const body = generateBodySchema.parse(req.body);
        if (!service) {
          throw notFoundError('3D visual service is not configured.');
        }

        const controller = new AbortController();
        res.on('close', () => {
          if (!res.writableEnded) {
            controller.abort();
          }
        });

        const result = await service.generateForMessage({
          conversationId: id,
          messageId,
          force: body?.force,
          modelId: body?.modelId,
          signal: controller.signal,
        });
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    },
  };
}
