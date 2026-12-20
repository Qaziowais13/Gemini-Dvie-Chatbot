import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GeminiProvider } from '../src/ai/gemini-provider.js';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { loadEnv, requireGeminiApiKey } from '../src/config/env.js';
import { createLogger } from '../src/config/logger.js';
import { openDatabase } from '../src/db/database.js';
import { AttachmentRepo } from '../src/repositories/attachment-repo.js';
import { ConversationRepo } from '../src/repositories/conversation-repo.js';
import { MessageRepo } from '../src/repositories/message-repo.js';
import { ChatOrchestrator } from '../src/services/chat-orchestrator.js';
import { LocalUploadStore } from '../src/storage/upload-store.js';
import { buildSamplePdf, buildSolidRedPng } from './helpers/media-fixtures.js';

const isLiveEnabled = process.env.RUN_LIVE_API_TESTS === '1';

describe.skipIf(!isLiveEnabled)('Live multimodal PNG and PDF understanding smoke', () => {
  let tempDir: string | null = null;

  afterEach(async () => {
    if (tempDir) await rm(tempDir, { recursive: true, force: true });
    tempDir = null;
  });

  it('extracts color from real PNG and code AURORA-7319 from real PDF via Gemini', async () => {
    const env = loadEnv(process.env);
    const apiKey = requireGeminiApiKey(env);
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'gemini-live-mm-'));
    const db = openDatabase(':memory:');
    const logger = createLogger(() => undefined);

    try {
      const conversationRepo = new ConversationRepo(db);
      const messageRepo = new MessageRepo(db);
      const attachmentRepo = new AttachmentRepo(db);
      const uploadStore = new LocalUploadStore(tempDir, logger);
      const orchestrator = new ChatOrchestrator({
        aiProvider: new GeminiProvider({ apiKey, timeoutMs: env.UPSTREAM_TIMEOUT_MS }),
        conversationRepo,
        messageRepo,
        attachmentRepo,
        uploadStore,
        logger,
      });

      const conv = conversationRepo.create({ title: 'Live Multimodal', modelId: DEFAULT_MODEL_ID });
      let pngReply = '';
      const pngStart = Date.now();
      await orchestrator.handleStreamTurn({
        conversationId: conv.id,
        content: 'What single dominant color fills this solid image? Reply with the color word.',
        files: [{ originalName: 'red.png', mimeType: 'image/png', buffer: buildSolidRedPng(16) }],
        emit: (ev, payload) => {
          if (ev === 'delta' && 'text' in payload) pngReply += payload.text;
        },
      });
      process.stdout.write(`[live-mm-png] ${Date.now() - pngStart}ms -> ${pngReply.trim()}\n`);
      expect(pngReply.toLowerCase()).toContain('red');

      let pdfReply = '';
      const pdfStart = Date.now();
      await orchestrator.handleStreamTurn({
        conversationId: conv.id,
        content: 'Extract the exact code string from the attached PDF.',
        files: [
          {
            originalName: 'code.pdf',
            mimeType: 'application/pdf',
            buffer: buildSamplePdf('AURORA-7319'),
          },
        ],
        emit: (ev, payload) => {
          if (ev === 'delta' && 'text' in payload) pdfReply += payload.text;
        },
      });
      process.stdout.write(`[live-mm-pdf] ${Date.now() - pdfStart}ms -> ${pdfReply.trim()}\n`);
      expect(pdfReply).toContain('AURORA-7319');
    } finally {
      db.close();
    }
  }, 45000);
});
