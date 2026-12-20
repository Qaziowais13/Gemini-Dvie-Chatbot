import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { AppError } from '../src/errors/app-error.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)(
  'Live thinking summary probe (models/gemini-3-flash-preview)',
  () => {
    it('requests includeThoughts on gemini-3-flash-preview and reports thought arrival honestly', async () => {
      const env = loadEnv(process.env);
      const apiKey = requireGeminiApiKey(env);
      const provider = new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS });

      const start = Date.now();
      let answer = '';
      let thinking = '';
      try {
        for await (const chunk of provider.streamChat({
          modelId: 'models/gemini-3-flash-preview',
          turns: [
            {
              role: 'user',
              parts: [
                {
                  type: 'text',
                  text: 'A train travels 120 km at 60 km/h and returns 120 km at 40 km/h. Reason carefully and give the exact average speed in km/h.',
                },
              ],
            },
          ],
        })) {
          if (chunk.thinkingText) thinking += chunk.thinkingText;
          if (chunk.deltaText) answer += chunk.deltaText;
        }
      } catch (err) {
        if (err instanceof AppError && err.code === 'RATE_LIMITED') {
          process.stdout.write(
            `[live-thinking] RATE_LIMITED (429) after ${Date.now() - start}ms\n`,
          );
          return;
        }
        throw err;
      }

      const elapsed = Date.now() - start;
      process.stdout.write(
        `[live-thinking] model=models/gemini-3-flash-preview thoughtChars=${thinking.length} answerChars=${answer.length} (${elapsed}ms)\n`,
      );
      expect(answer.trim().length).toBeGreaterThan(0);
      expect(answer).toContain('48');
    }, 45000);
  },
);
