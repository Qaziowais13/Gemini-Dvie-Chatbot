import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createLogger } from '../src/config/logger.js';
import { AppError } from '../src/errors/app-error.js';
import { LocalUploadStore } from '../src/storage/upload-store.js';

describe('LocalUploadStore', () => {
  let tempDir: string;
  let logs: string[];
  let store: LocalUploadStore;

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'gemini-uploads-test-'));
    logs = [];
    store = new LocalUploadStore(
      tempDir,
      createLogger((line) => logs.push(line)),
    );
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('deletes existing uploaded files cleanly', async () => {
    const fileName = '22222222-2222-4222-8222-222222222222.png';
    const filePath = store.resolveSafePath(fileName);
    await writeFile(filePath, Buffer.from('test-bytes'));
    expect(existsSync(filePath)).toBe(true);

    await store.deleteFiles([fileName]);
    expect(existsSync(filePath)).toBe(false);
    expect(logs).toHaveLength(0);
  });

  it('tolerates ENOENT for already-missing files without throwing', async () => {
    await expect(
      store.deleteFiles(['33333333-3333-4333-8333-333333333333.pdf']),
    ).resolves.toBeUndefined();
    expect(logs).toHaveLength(0);
  });

  it('rejects path-traversal and unsafe filenames with 400 VALIDATION_ERROR', () => {
    const unsafeNames = ['../evil.txt', '..\\evil.txt', 'nested/file.png', '', 'a\0b.png'];
    for (const bad of unsafeNames) {
      expect(() => store.resolveSafePath(bad)).toThrow(AppError);
      try {
        store.resolveSafePath(bad);
      } catch (err) {
        const appErr = err as AppError;
        expect(appErr.httpStatus).toBe(400);
        expect(appErr.code).toBe('VALIDATION_ERROR');
      }
    }
  });
});
