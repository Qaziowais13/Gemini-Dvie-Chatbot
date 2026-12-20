import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)('GeminiProvider live API smoke', () => {
  it('streams visible text and tokenCount from models/gemini-3.5-flash-lite', async () => {
    const env = loadEnv(process.env);
    const apiKey = requireGeminiApiKey(env);
    const provider = new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS });

    let assembled = '';
    let tokenCount: number | undefined;
    let chunkCount = 0;

    for await (const chunk of provider.streamChat({
      modelId: DEFAULT_MODEL_ID,
      turns: [
        {
          role: 'user',
          parts: [{ type: 'text', text: 'Reply with GEMINI_LIVE_OK and one short confirmation.' }],
        },
      ],
      maxOutputTokens: 64,
    })) {
      chunkCount += 1;
      assembled += chunk.deltaText;
      if (chunk.tokenCount !== undefined) {
        tokenCount = chunk.tokenCount;
      }
    }

    expect(chunkCount).toBeGreaterThanOrEqual(1);
    expect(assembled.trim().length).toBeGreaterThan(0);
    expect(assembled).toContain('GEMINI_LIVE_OK');
    expect(typeof tokenCount).toBe('number');
    expect(tokenCount).toBeGreaterThan(0);
  }, 25000);
});
