import { DEFAULT_MODEL_ID } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { decideVisualization } from '../src/dvie/visual-decision-engine.js';
import { validateVisualPlan } from '../src/dvie/visual-plan-validator.js';
import { VisualPlannerService } from '../src/dvie/visual-planner-service.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)('Live DVIE structured JSON visual plan smoke', () => {
  it('generates a schema-valid VisualPlan on models/gemini-3.5-flash-lite', async () => {
    const env = loadEnv(process.env);
    const apiKey = requireGeminiApiKey(env);
    const provider = new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS });
    const planner = new VisualPlannerService(provider);

    const prompt =
      'Explain how an Express REST API processes a client request and persists to SQLite.';
    const decision = decideVisualization(prompt, 'auto');
    expect(decision.shouldVisualize).toBe(true);

    const start = Date.now();
    const plan = await planner.generatePlan({
      prompt,
      assistantReply:
        'The browser sends JSON to Express middleware, controllers validate via Zod, services run logic, and SQLite stores rows.',
      modelId: DEFAULT_MODEL_ID,
      decision,
    });
    const elapsed = Date.now() - start;

    expect(plan).not.toBeNull();
    const validated = validateVisualPlan(plan);
    process.stdout.write(
      `[live-dvie] "${validated.title}" kind=${validated.kind} nodes=${validated.nodes.length} edges=${validated.edges.length} levels=${validated.levels.length} (${elapsed}ms)\n`,
    );
    expect(validated.sourceType).toBe('ai_generated');
    expect(validated.nodes.length).toBeGreaterThanOrEqual(2);
    expect(validated.levels.length).toBeGreaterThanOrEqual(1);
  }, 45000);
});
