import type {
  ConversationVisualsResponse,
  SelfArchitectureResponse,
  VisualPlan,
} from '@gemini-clone/shared';
import type { Request, RequestHandler, Response } from 'express';
import { z } from 'zod';
import { notFoundError } from '../errors/app-error.js';
import type { IConversationRepo } from '../repositories/interfaces.js';
import { buildVerifiedSelfArchitecture } from './self-arch-builder.js';
import type { IVisualRepo } from './visual-interfaces.js';

const idParamSchema = z.object({ id: z.string().uuid() });

export interface DvieControllerDeps {
  readonly visualRepo?: IVisualRepo;
  readonly conversationRepo?: IConversationRepo;
  readonly getSelfArchitecture?: () => VisualPlan;
}

export interface DvieHandlers {
  readonly getSelfArchitecture: RequestHandler;
  readonly listConversationVisuals: RequestHandler;
}

export function createDvieController(deps: DvieControllerDeps = {}): DvieHandlers {
  return {
    getSelfArchitecture(_req: Request, res: Response): void {
      const visual = deps.getSelfArchitecture?.() ?? buildVerifiedSelfArchitecture();
      const body: SelfArchitectureResponse = { visual };
      res.status(200).json(body);
    },

    listConversationVisuals(req: Request, res: Response): void {
      const { id } = idParamSchema.parse(req.params);
      if (!deps.conversationRepo || !deps.visualRepo) {
        throw notFoundError('Visual store is not configured.');
      }
      const conversation = deps.conversationRepo.findById(id);
      if (!conversation) {
        throw notFoundError('Conversation not found.');
      }
      const visuals = deps.visualRepo.listByConversationId(id);
      const body: ConversationVisualsResponse = { visuals };
      res.status(200).json(body);
    },
  };
}
