import type { DvieMode, VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import type { ILogger } from '../config/logger.js';
import type { SseEmitFn } from '../services/stream-turn-types.js';
import { enrichVisualPlanAssets } from './asset-resolver.js';
import { buildVerifiedSelfArchitecture } from './self-arch-builder.js';
import { decideVisualization } from './visual-decision-engine.js';
import { validateVisualPlan } from './visual-plan-validator.js';
import type { IVisualPlannerService } from './visual-planner-service.js';
import type { IVisualRepo } from './visual-interfaces.js';

export interface ProcessVisualTurnInput {
  readonly messageId: string;
  readonly prompt: string;
  readonly assistantReply: string;
  readonly modelId: string;
  readonly mode?: DvieMode;
  readonly signal?: AbortSignal;
  readonly emit: SseEmitFn;
}

export interface IDvieService {
  processTurn(input: ProcessVisualTurnInput): Promise<void>;
}

export interface DvieServiceDeps {
  readonly visualRepo: IVisualRepo;
  readonly planner: IVisualPlannerService;
  readonly logger: ILogger;
  readonly getSelfArchitecture?: () => VisualPlan;
}

export class DvieService implements IDvieService {
  private readonly deps: DvieServiceDeps;

  public constructor(deps: DvieServiceDeps) {
    this.deps = deps;
  }

  public async processTurn(input: ProcessVisualTurnInput): Promise<void> {
    const { messageId, prompt, assistantReply, modelId, mode = 'auto', signal, emit } = input;
    if (signal?.aborted) return;

    const emitStage = (stage: VisualStatusStage, label: string): void => {
      if (!signal?.aborted) emit('visual_status', { messageId, stage, label });
    };

    try {
      if (mode === 'off') {
        emitStage('skipped', 'Visual intelligence disabled.');
        return;
      }

      emitStage('analyzing', 'Analyzing prompt for visual structure...');
      const decision = decideVisualization(prompt, mode, assistantReply);
      if (!decision.shouldVisualize) {
        emitStage('skipped', decision.reason);
        return;
      }

      let rawPlan: VisualPlan | null;
      if (decision.isSelfArchitecture) {
        emitStage('building_graph', 'Scanning verified repository architecture...');
        rawPlan = this.deps.getSelfArchitecture?.() ?? buildVerifiedSelfArchitecture();
      } else {
        emitStage('planning', 'Designing structured visual hierarchy...');
        rawPlan = await this.deps.planner.generatePlan(
          { prompt, assistantReply, modelId, decision },
          signal,
        );
      }

      if (signal?.aborted) return;
      if (!rawPlan) {
        emitStage('unavailable', 'Visual plan unavailable for this response.');
        return;
      }

      emitStage('resolving_assets', 'Resolving curated visual assets...');
      const enriched = enrichVisualPlanAssets(rawPlan);
      const finalPlan = decision.isSelfArchitecture ? enriched : validateVisualPlan(enriched);
      this.deps.visualRepo.save(messageId, finalPlan);
      emit('visual_plan', { messageId, visual: finalPlan });
      emitStage('ready', 'Visual workspace ready.');
    } catch (err) {
      this.deps.logger.warn('DVIE processing skipped after non-fatal error', {
        messageId,
        cause: err,
      });
      emitStage('unavailable', 'Visual view unavailable for this response.');
    }
  }
}
