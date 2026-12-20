import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/db/database.js';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('Thinking summary SSE separation, persistence, and idempotent migration', () => {
  let harness: TestAppHarness | null = null;
  let tempDir: string | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
    if (tempDir) await rm(tempDir, { recursive: true, force: true });
    tempDir = null;
  });

  it('emits thinking separately from delta and persists thinking without mixing into content', async () => {
    const fakeAi = new FakeAiProvider(
      [
        {
          chunks: [
            { deltaText: '', thinkingText: 'Step 1: analyze. ' },
            { deltaText: '', thinkingText: 'Step 2: solve.' },
            { deltaText: 'Final answer: 42.', tokenCount: 18 },
          ],
        },
      ],
      { title: 'Math Reasoning' },
    );
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app)
      .post('/api/v1/conversations')
      .send({ modelId: 'models/gemini-3-flash-preview' });
    const convId = created.body.conversation.id as string;

    const res = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .send({ content: 'Solve this puzzle' });
    expect(res.status).toBe(200);

    const events = parseSseStream(res.text);
    expect(events.map((e) => e.event)).toEqual([
      'meta',
      'thinking',
      'thinking',
      'delta',
      'title',
      'done',
    ]);

    const detail = await request(harness.app).get(`/api/v1/conversations/${convId}`);
    expect(detail.status).toBe(200);
    const assistant = detail.body.messages[1];
    expect(assistant.content).toBe('Final answer: 42.');
    expect(assistant.content).not.toContain('Step 1');
    expect(assistant.thinking).toBe('Step 1: analyze. Step 2: solve.');
  });

  it('migrates an existing SQLite messages table lacking the thinking column idempotently', async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'gemini-mig-'));
    const dbFile = path.join(tempDir, 'legacy.sqlite');
    const legacy = new DatabaseSync(dbFile);
    legacy.exec(
      'CREATE TABLE conversations (id TEXT PRIMARY KEY, title TEXT NOT NULL, model_id TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL); CREATE TABLE messages (id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL, role TEXT NOT NULL, content TEXT NOT NULL, status TEXT NOT NULL, model_id TEXT, prompt_tokens INTEGER, output_tokens INTEGER, error_code TEXT, turn_index INTEGER NOT NULL, created_at TEXT NOT NULL);',
    );
    legacy.close();

    const migrated = openDatabase(dbFile);
    const cols = migrated.prepare('PRAGMA table_info(messages)').all() as Array<{ name?: unknown }>;
    expect(cols.some((c) => c.name === 'thinking')).toBe(true);
    migrated.close();
  });
});
