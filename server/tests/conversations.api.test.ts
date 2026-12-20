import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID } from '../src/ai/model-registry.js';
import { createTestAppHarness, type TestAppHarness } from './helpers/test-app.js';

describe('/api/v1/conversations CRUD API', () => {
  let harness: TestAppHarness;

  beforeEach(async () => {
    harness = await createTestAppHarness();
  });

  afterEach(async () => {
    await harness.cleanup();
  });

  it('completes full CRUD lifecycle and cascades uploaded file deletion', async () => {
    const createRes = await request(harness.app).post('/api/v1/conversations').send({});
    expect(createRes.status).toBe(201);
    const convId = createRes.body.conversation.id as string;
    expect(createRes.body.conversation.modelId).toBe(DEFAULT_MODEL_ID);

    const msg = harness.messageRepo.create({
      conversationId: convId,
      role: 'user',
      content: 'Hi',
      turnIndex: 0,
    });
    const storedName = '44444444-4444-4444-8444-444444444444.png';
    const diskPath = path.join(harness.uploadsDir, storedName);
    await writeFile(diskPath, Buffer.from('png-data'));
    harness.attachmentRepo.create({
      messageId: msg.id,
      originalName: 'photo.png',
      storedName,
      mimeType: 'image/png',
      byteSize: 8,
    });

    const listRes = await request(harness.app).get('/api/v1/conversations');
    expect(listRes.status).toBe(200);
    expect(listRes.body.conversations).toHaveLength(1);

    const getRes = await request(harness.app).get(`/api/v1/conversations/${convId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.messages[0].attachments[0].originalName).toBe('photo.png');
    expect(getRes.body.messages[0].attachments[0].storedName).toBeUndefined();

    const patchRes = await request(harness.app)
      .patch(`/api/v1/conversations/${convId}`)
      .send({ title: 'Updated Title', modelId: 'models/gemini-3-flash-preview' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.conversation.title).toBe('Updated Title');

    const delRes = await request(harness.app).delete(`/api/v1/conversations/${convId}`);
    expect(delRes.status).toBe(204);
    expect(existsSync(diskPath)).toBe(false);
    expect((await request(harness.app).get(`/api/v1/conversations/${convId}`)).status).toBe(404);
  });

  it('returns 400 VALIDATION_ERROR on bad inputs and 404 NOT_FOUND on unknown UUID', async () => {
    const missingId = '99999999-9999-4999-8999-999999999999';
    expect((await request(harness.app).get('/api/v1/conversations/not-a-uuid')).status).toBe(400);
    expect((await request(harness.app).get(`/api/v1/conversations/${missingId}`)).status).toBe(404);

    const badModel = await request(harness.app)
      .post('/api/v1/conversations')
      .send({ modelId: 'models/gemini-2.5-flash' });
    expect(badModel.status).toBe(400);
    expect(badModel.body.error.code).toBe('VALIDATION_ERROR');

    const created = await request(harness.app).post('/api/v1/conversations').send({});
    const badTitle = await request(harness.app)
      .patch(`/api/v1/conversations/${created.body.conversation.id as string}`)
      .send({ title: '   ' });
    expect(badTitle.status).toBe(400);
    expect(badTitle.body.error.code).toBe('VALIDATION_ERROR');
  });
});
