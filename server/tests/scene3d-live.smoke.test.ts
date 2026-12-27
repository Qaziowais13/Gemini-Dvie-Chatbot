import { DEFAULT_MODEL_ID, type Scene3dPlan } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import {
  Scene3dPlannerService,
  type GenerateScene3dPromptInput,
} from '../src/dvie-3d/scene3d-planner-service.js';
import { validateScene3dPlan } from '../src/dvie-3d/scene3d-validator.js';
import { AppError } from '../src/errors/app-error.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

async function generateWithTransientRetry(
  planner: Scene3dPlannerService,
  input: GenerateScene3dPromptInput,
): Promise<Scene3dPlan> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await planner.generateScene(input);
    } catch (err) {
      const retryable = err instanceof AppError && err.retryable && err.code === 'UPSTREAM_ERROR';
      if (!retryable || attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw new Error('Unreachable');
}

function buildPlanner(): Scene3dPlannerService {
  const env = loadEnv(process.env);
  const apiKey = requireGeminiApiKey(env);
  const provider = new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS });
  return new Scene3dPlannerService(provider);
}

describe.skipIf(!isLiveEnabled)('Live Scene3D generation smoke (Circulatory & GEMM)', () => {
  it('generates a valid 3D Human Circulatory System blood-flow scene', async () => {
    const start = Date.now();
    const plan = await generateWithTransientRetry(buildPlanner(), {
      userPrompt:
        'Explain the human circulatory system including the four heart chambers, lungs, pulmonary circulation, and systemic circulation showing oxygenated vs deoxygenated blood flow.',
      assistantReply:
        'Deoxygenated blood enters the right atrium and right ventricle, flows to the lungs for oxygenation, returns to the left atrium and left ventricle, and pumps out through the aorta to systemic body tissues.',
      modelId: DEFAULT_MODEL_ID,
    });
    const elapsed = Date.now() - start;
    const validated = validateScene3dPlan(plan);
    process.stdout.write(
      `[live-3d:circulatory] title="${validated.title}" domain="${validated.domain}" nodes=${validated.nodes.length} flows=${validated.flows.length} toggles=${validated.toggles.length} latency=${elapsed}ms\n`,
    );
    expect(validated.nodes.length).toBeGreaterThanOrEqual(4);
    expect(validated.flows.length).toBeGreaterThanOrEqual(1);
    expect(validated.toggles.length).toBeGreaterThanOrEqual(1);
  }, 60000);

  it('generates a valid 3D GEMM tiled matrix multiplication scene', async () => {
    const start = Date.now();
    const plan = await generateWithTransientRetry(buildPlanner(), {
      userPrompt:
        'Explain GEMM tiled matrix multiplication (C = A * B) across GPU HBM, SRAM shared-memory tile buffers, and a systolic MAC compute array.',
      assistantReply:
        'Tiles of Matrix A and Matrix B load from global HBM into fast on-chip SRAM buffers, stream orthogonally into multiply-accumulate (MAC) units, and accumulate partial sums into output Matrix C tiles.',
      modelId: DEFAULT_MODEL_ID,
    });
    const elapsed = Date.now() - start;
    const validated = validateScene3dPlan(plan);
    process.stdout.write(
      `[live-3d:gemm] title="${validated.title}" domain="${validated.domain}" nodes=${validated.nodes.length} flows=${validated.flows.length} toggles=${validated.toggles.length} latency=${elapsed}ms\n`,
    );
    expect(validated.nodes.length).toBeGreaterThanOrEqual(4);
    expect(validated.flows.length).toBeGreaterThanOrEqual(1);
    expect(validated.toggles.length).toBeGreaterThanOrEqual(1);
  }, 60000);
});
