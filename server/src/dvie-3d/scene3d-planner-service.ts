import type { Scene3dPlan } from '@gemini-clone/shared';
import type { IAiProvider } from '../ai/ai-provider.js';
import { DEFAULT_MODEL_ID } from '../ai/model-registry.js';
import { SCENE3D_RESPONSE_SCHEMA, SCENE3D_SYSTEM_PROMPT } from './scene3d-schema.js';
import { parseAndValidateScene3d } from './scene3d-validator.js';

export interface GenerateScene3dPromptInput {
  readonly userPrompt: string;
  readonly assistantReply: string;
  readonly modelId?: string;
}

export interface IScene3dPlannerService {
  generateScene(input: GenerateScene3dPromptInput, signal?: AbortSignal): Promise<Scene3dPlan>;
}

function buildScene3dPrompt(input: GenerateScene3dPromptInput): string {
  return [
    `Topic / User prompt: ${input.userPrompt.slice(0, 700)}`,
    `Assistant explanation: ${input.assistantReply.slice(0, 1800)}`,
    'Design an accurate, domain-agnostic 3D interactive runtime Scene3dPlan JSON with meaningful 3D geometry, animated particle flows along curved 3D paths, and dynamic flow/layer toggles.',
  ].join('\n\n');
}

export class Scene3dPlannerService implements IScene3dPlannerService {
  private readonly aiProvider: IAiProvider;

  public constructor(aiProvider: IAiProvider) {
    this.aiProvider = aiProvider;
  }

  public async generateScene(
    input: GenerateScene3dPromptInput,
    signal?: AbortSignal,
  ): Promise<Scene3dPlan> {
    if (!this.aiProvider.generateStructuredJson) {
      throw new Error('Configured AI provider does not support structured 3D generation.');
    }

    const rawJson = await this.aiProvider.generateStructuredJson(
      {
        modelId: input.modelId ?? DEFAULT_MODEL_ID,
        systemInstruction: SCENE3D_SYSTEM_PROMPT,
        prompt: buildScene3dPrompt(input),
        responseSchema: SCENE3D_RESPONSE_SCHEMA,
        maxOutputTokens: 4096,
      },
      signal,
    );

    return parseAndValidateScene3d(rawJson);
  }
}
