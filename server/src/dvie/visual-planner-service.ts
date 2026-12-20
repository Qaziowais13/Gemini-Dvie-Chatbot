import type { VisualPlan } from '@gemini-clone/shared';
import type { IAiProvider } from '../ai/ai-provider.js';
import { DEFAULT_MODEL_ID } from '../ai/model-registry.js';
import { enrichVisualPlanAssets } from './asset-resolver.js';
import type { VisualDecision } from './visual-decision-engine.js';
import { parseAndValidateVisualPlan, validateVisualPlan } from './visual-plan-validator.js';
import {
  VISUAL_PLAN_RESPONSE_SCHEMA,
  VISUAL_PLANNER_SYSTEM_PROMPT,
} from './visual-planner-schema.js';

export interface GenerateVisualPlanInput {
  readonly prompt: string;
  readonly assistantReply: string;
  readonly modelId?: string;
  readonly decision: VisualDecision;
}

export interface IVisualPlannerService {
  generatePlan(input: GenerateVisualPlanInput, signal?: AbortSignal): Promise<VisualPlan | null>;
}

function buildPlannerPrompt(input: GenerateVisualPlanInput): string {
  const replyExcerpt = input.assistantReply.slice(0, 1200).trim();
  return [
    `Preferred visual kind: ${input.decision.preferredKind}`,
    `Estimated complexity: ${input.decision.complexity}`,
    `User prompt: ${input.prompt.slice(0, 600)}`,
    replyExcerpt ? `Assistant explanation excerpt: ${replyExcerpt}` : '',
    'Build a clear, accurate visual graph with valid node/edge/level references.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export class VisualPlannerService implements IVisualPlannerService {
  private readonly aiProvider: IAiProvider;

  public constructor(aiProvider: IAiProvider) {
    this.aiProvider = aiProvider;
  }

  public async generatePlan(
    input: GenerateVisualPlanInput,
    signal?: AbortSignal,
  ): Promise<VisualPlan | null> {
    if (!this.aiProvider.generateStructuredJson) {
      return null;
    }

    const rawJson = await this.aiProvider.generateStructuredJson(
      {
        modelId: input.modelId ?? DEFAULT_MODEL_ID,
        systemInstruction: VISUAL_PLANNER_SYSTEM_PROMPT,
        prompt: buildPlannerPrompt(input),
        responseSchema: VISUAL_PLAN_RESPONSE_SCHEMA,
        maxOutputTokens: 4096,
      },
      signal,
    );

    if (!rawJson) {
      return null;
    }

    const parsed = parseAndValidateVisualPlan(rawJson);
    const enriched = enrichVisualPlanAssets({ ...parsed, sourceType: 'ai_generated' });
    return validateVisualPlan(enriched);
  }
}
