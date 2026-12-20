import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { VERIFIED_MODELS } from '../src/ai/model-registry.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';
import { AppError } from '../src/errors/app-error.js';
import { MAX_TITLE_LENGTH, TitleService } from '../src/services/title-service.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)('Live multi-model switching and auto-title smoke', () => {
  it('generates a valid title and probes all 3 verified Free-Tier Flash models', async () => {
    const env = loadEnv(process.env);
    const apiKey = requireGeminiApiKey(env);
    const provider = new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS });
    const titleService = new TitleService({
      aiProvider: provider,
      logger: createLogger(() => undefined),
    });

    const titleStart = Date.now();
    const title = await titleService.generateSafeTitle(
      'Explain how SQLite WAL mode improves concurrent read performance.',
    );
    const titleMs = Date.now() - titleStart;
    process.stdout.write(`[live-title] "${title}" (${titleMs}ms)\n`);
    expect(title.length).toBeGreaterThan(0);
    expect(title.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);

    let successCount = 0;
    for (const model of VERIFIED_MODELS) {
      const start = Date.now();
      try {
        let assembled = '';
        for await (const chunk of provider.streamChat({
          modelId: model.id,
          turns: [{ role: 'user', parts: [{ type: 'text', text: 'Reply with OK.' }] }],
          maxOutputTokens: 32,
        })) {
          assembled += chunk.deltaText;
        }
        const elapsed = Date.now() - start;
        process.stdout.write(`[live-model] ${model.id}: OK (${elapsed}ms)\n`);
        expect(assembled.trim().length).toBeGreaterThan(0);
        successCount += 1;
      } catch (err) {
        const elapsed = Date.now() - start;
        const isQuota = err instanceof AppError && err.code === 'RATE_LIMITED';
        process.stdout.write(
          `[live-model] ${model.id}: ${isQuota ? 'RATE_LIMITED (429)' : 'ERROR'} (${elapsed}ms)\n`,
        );
        if (!isQuota) throw err;
      }
    }

    expect(successCount).toBeGreaterThanOrEqual(1);
  }, 60000);
});
