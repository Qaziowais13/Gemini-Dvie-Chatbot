import { readdir } from 'node:fs/promises';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeAiProvider } from './helpers/fake-ai-provider.js';
import { buildSolidRedPng } from './helpers/media-fixtures.js';
import { parseSseStream } from './helpers/sse-parser.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('POST /api/v1/conversations/:id/messages/stream multimodal uploads', () => {
  let harness: TestAppHarness | null = null;

  afterEach(async () => {
    if (harness) await harness.cleanup();
    harness = null;
  });

  it('stores validated PNG, forwards inlineData, hydrates GET, and cascades DELETE', async () => {
    const fakeAi = new FakeAiProvider([{ chunks: [{ deltaText: 'I see a red square.' }] }], {
      title: 'Red Square Image',
    });
    harness = await createTestAppHarness(fakeAi);
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;
    const pngBuf = buildSolidRedPng(4);

    const res = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .field('content', 'What color is this image?')
      .attach('files', pngBuf, { filename: 'red.png', contentType: 'image/png' });

    expect(res.status).toBe(200);
    const events = parseSseStream(res.text);
    expect(events.map((e) => e.event)).toEqual(['meta', 'delta', 'title', 'done']);

    const sentParts = fakeAi.calls[0]?.turns[0]?.parts ?? [];
    expect(sentParts).toContainEqual({
      type: 'inlineData',
      mimeType: 'image/png',
      data: pngBuf.toString('base64'),
    });

    const filesOnDisk = await readdir(harness.uploadsDir);
    expect(filesOnDisk).toHaveLength(1);
    expect(filesOnDisk[0]).toMatch(/\.png$/);

    const detail = await request(harness.app).get(`/api/v1/conversations/${convId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.messages[0].attachments).toHaveLength(1);
    expect(detail.body.messages[0].attachments[0].originalName).toBe('red.png');

    const del = await request(harness.app).delete(`/api/v1/conversations/${convId}`);
    expect(del.status).toBe(204);
    expect(await readdir(harness.uploadsDir)).toHaveLength(0);
  });

  it('rejects spoofed PNG with 400 INVALID_FILE and >3 files with 413 FILE_TOO_LARGE', async () => {
    harness = await createTestAppHarness(new FakeAiProvider());
    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const convId = created.body.conversation.id as string;

    const spoofed = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .field('content', 'Analyze')
      .attach('files', Buffer.from('not a png'), {
        filename: 'spoof.png',
        contentType: 'image/png',
      });

    expect(spoofed.status).toBe(400);
    expect(spoofed.body.error.code).toBe('INVALID_FILE');
    expect(harness.messageRepo.listByConversation(convId)).toHaveLength(0);
    expect(await readdir(harness.uploadsDir)).toHaveLength(0);

    const png = buildSolidRedPng(2);
    const tooMany = await request(harness.app)
      .post(`/api/v1/conversations/${convId}/messages/stream`)
      .field('content', 'Four files')
      .attach('files', png, { filename: 'a.png', contentType: 'image/png' })
      .attach('files', png, { filename: 'b.png', contentType: 'image/png' })
      .attach('files', png, { filename: 'c.png', contentType: 'image/png' })
      .attach('files', png, { filename: 'd.png', contentType: 'image/png' });

    expect(tooMany.status).toBe(413);
    expect(tooMany.body.error.code).toBe('FILE_TOO_LARGE');
    expect(await readdir(harness.uploadsDir)).toHaveLength(0);
  });
});
