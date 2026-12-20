import { describe, expect, it } from 'vitest';
import {
  buildGenerateStreamConfig,
  MIN_THINKING_OUTPUT_TOKENS,
  THINKING_MODEL_ID,
} from '../src/ai/gemini-request-builder.js';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';

const BASE_TURNS = [{ role: 'user' as const, parts: [{ type: 'text' as const, text: 'Hello' }] }];

describe('buildGenerateStreamConfig (DEF-001 thinking budget guard)', () => {
  it('attaches thinkingConfig for gemini-3-flash-preview when maxOutputTokens is undefined or >= 256', () => {
    const signal = new AbortController().signal;

    const defaultCfg = buildGenerateStreamConfig(
      { modelId: THINKING_MODEL_ID, turns: BASE_TURNS },
      THINKING_MODEL_ID,
      signal,
    );
    expect(defaultCfg.thinkingConfig).toEqual({ includeThoughts: true });

    const largeCfg = buildGenerateStreamConfig(
      { modelId: THINKING_MODEL_ID, turns: BASE_TURNS, maxOutputTokens: 512 },
      THINKING_MODEL_ID,
      signal,
    );
    expect(largeCfg.thinkingConfig).toEqual({ includeThoughts: true });
    expect(largeCfg.maxOutputTokens).toBe(512);

    const boundaryCfg = buildGenerateStreamConfig(
      {
        modelId: THINKING_MODEL_ID,
        turns: BASE_TURNS,
        maxOutputTokens: MIN_THINKING_OUTPUT_TOKENS,
      },
      THINKING_MODEL_ID,
      signal,
    );
    expect(boundaryCfg.thinkingConfig).toEqual({ includeThoughts: true });
  });

  it('omits thinkingConfig for gemini-3-flash-preview when maxOutputTokens is below 256', () => {
    const signal = new AbortController().signal;

    const lowCfg = buildGenerateStreamConfig(
      { modelId: THINKING_MODEL_ID, turns: BASE_TURNS, maxOutputTokens: 32 },
      THINKING_MODEL_ID,
      signal,
    );
    expect(lowCfg.thinkingConfig).toBeUndefined();
    expect(lowCfg.maxOutputTokens).toBe(32);

    const underBoundaryCfg = buildGenerateStreamConfig(
      { modelId: THINKING_MODEL_ID, turns: BASE_TURNS, maxOutputTokens: 255 },
      THINKING_MODEL_ID,
      signal,
    );
    expect(underBoundaryCfg.thinkingConfig).toBeUndefined();
  });

  it('never attaches thinkingConfig for fast Flash-Lite models', () => {
    const signal = new AbortController().signal;

    const defaultLite = buildGenerateStreamConfig(
      { modelId: DEFAULT_MODEL_ID, turns: BASE_TURNS },
      DEFAULT_MODEL_ID,
      signal,
    );
    expect(defaultLite.thinkingConfig).toBeUndefined();

    const largeLite = buildGenerateStreamConfig(
      { modelId: DEFAULT_MODEL_ID, turns: BASE_TURNS, maxOutputTokens: 512 },
      DEFAULT_MODEL_ID,
      signal,
    );
    expect(largeLite.thinkingConfig).toBeUndefined();
  });
});
