import type { ModelInfo } from '@gemini-clone/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { IAiProvider } from '../src/ai/ai-provider.js';
import { DEFAULT_MODEL_ID, listVerifiedModels } from '../src/ai/model-registry.js';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';

describe('GET /api/v1/models', () => {
  it('returns 200 with exact 3 verified Flash models and excludes deprecated/Pro IDs', async () => {
    const env = loadEnv({});
    const logger = createLogger(() => undefined);
    const app = createApp({ env, logger });

    const res = await request(app).get('/api/v1/models');
    expect(res.status).toBe(200);
    expect(res.body.defaultModelId).toBe(DEFAULT_MODEL_ID);

    const models = res.body.models as ModelInfo[];
    const ids = models.map((model) => model.id);
    expect(ids).toEqual([
      'models/gemini-3.5-flash-lite',
      'models/gemini-3-flash-preview',
      'models/gemini-3.1-flash-lite',
    ]);
    expect(ids).not.toContain('models/gemini-2.5-flash');
    expect(ids).not.toContain('models/gemini-pro-latest');
    expect(ids).not.toContain('models/gemini-3.1-pro-preview');
  });

  it('supports optional injected aiProvider cleanly', async () => {
    const fakeProvider: IAiProvider = {
      listVerifiedModels: () => listVerifiedModels(),
      async *streamChat() {
        yield { deltaText: 'ok', tokenCount: 1 };
      },
      async generateTitle() {
        return 'Sample Title';
      },
    };
    const app = createApp({
      env: loadEnv({}),
      logger: createLogger(() => undefined),
      aiProvider: fakeProvider,
    });

    const res = await request(app).get('/api/v1/models');
    expect(res.status).toBe(200);
    expect(res.body.models).toHaveLength(3);
  });
});
