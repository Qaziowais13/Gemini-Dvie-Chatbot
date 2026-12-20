import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../src/config/logger.js';
import {
  buildFallbackTitle,
  FALLBACK_DEFAULT_TITLE,
  MAX_TITLE_LENGTH,
  TitleService,
} from '../src/services/title-service.js';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';

describe('TitleService and fallback title sanitization', () => {
  it('strips markdown/quotes/newlines, enforces 60-char cap, and handles empty prompts', () => {
    expect(buildFallbackTitle('  "## **SQLite**\nWAL\tMode Guide"  ')).toBe(
      'SQLite WAL Mode Guide',
    );
    const longPrompt = 'Explain '.repeat(20);
    const capped = buildFallbackTitle(longPrompt);
    expect(capped.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
    expect(capped.length).toBeGreaterThan(0);

    expect(buildFallbackTitle('   \n\t "" ``` ```  ')).toBe(FALLBACK_DEFAULT_TITLE);
  });

  it('sanitizes provider-generated titles cleanly', async () => {
    const fakeAi = new FakeAiProvider([], { title: '"**TypeScript** Debounce Helper"\n' });
    const service = new TitleService({ aiProvider: fakeAi, logger: createLogger(() => undefined) });

    const title = await service.generateSafeTitle('Write a debounce helper');
    expect(title).toBe('TypeScript Debounce Helper');
  });

  it('falls back deterministically without throwing on 429 or timeout errors', async () => {
    const logged: string[] = [];
    const logger = createLogger((line) => logged.push(line));
    const fakeAi = new FakeAiProvider([], { errorToThrow: { status: 429, message: 'Quota hit' } });
    const service = new TitleService({ aiProvider: fakeAi, logger });

    const t1 = await service.generateSafeTitle('Compare REST vs SSE streaming');
    expect(t1).toBe('Compare REST vs SSE streaming');
    expect(logged.length).toBe(1);

    const timeoutErr = Object.assign(new Error('Request timed out'), { name: 'AbortError' });
    fakeAi.setTitleBehavior({ errorToThrow: timeoutErr });
    const t2 = await service.generateSafeTitle('Explain SQLite foreign keys');
    expect(t2).toBe('Explain SQLite foreign keys');

    fakeAi.setTitleBehavior({ title: '   ' });
    const spy = vi.spyOn(fakeAi, 'generateTitle');
    const t3 = await service.generateSafeTitle('Plan study schedule');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(t3).toBe('Plan study schedule');
  });
});
