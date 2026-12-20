import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ILogger } from '../config/logger.js';
import { AppError, badRequestError } from '../errors/app-error.js';

export interface IUploadStore {
  resolveSafePath(storedName: string): string;
  saveFile(buffer: Buffer, extension: string): Promise<{ storedName: string }>;
  readFileBase64(storedName: string): Promise<string>;
  deleteFiles(storedNames: readonly string[]): Promise<void>;
}

const SAFE_EXT_RE = /^[a-z0-9]{1,8}$/;

function isErrnoWithCode(err: unknown, code: string): boolean {
  return typeof err === 'object' && err !== null && (err as NodeJS.ErrnoException).code === code;
}

export class LocalUploadStore implements IUploadStore {
  private readonly rootDir: string;
  private readonly logger: ILogger;

  public constructor(uploadsDir: string, logger: ILogger) {
    this.rootDir = path.resolve(uploadsDir);
    this.logger = logger;
  }

  public resolveSafePath(storedName: string): string {
    if (
      !storedName ||
      storedName.includes('\0') ||
      storedName.includes('/') ||
      storedName.includes('\\') ||
      storedName.includes('..') ||
      path.basename(storedName) !== storedName
    ) {
      throw badRequestError('Invalid attachment file name.', 'VALIDATION_ERROR');
    }

    const resolved = path.resolve(this.rootDir, storedName);
    if (!resolved.startsWith(`${this.rootDir}${path.sep}`)) {
      throw badRequestError('Attachment path escapes uploads root.', 'VALIDATION_ERROR');
    }
    return resolved;
  }

  public async saveFile(buffer: Buffer, extension: string): Promise<{ storedName: string }> {
    const safeExt = extension.trim().toLowerCase().replace(/^\./, '');
    if (!SAFE_EXT_RE.test(safeExt)) {
      throw new AppError(400, 'INVALID_FILE', 'Invalid file extension for storage.', false);
    }
    const storedName = `${randomUUID()}.${safeExt}`;
    const targetPath = this.resolveSafePath(storedName);
    await mkdir(this.rootDir, { recursive: true });
    await writeFile(targetPath, buffer);
    return { storedName };
  }

  public async readFileBase64(storedName: string): Promise<string> {
    const targetPath = this.resolveSafePath(storedName);
    const data = await readFile(targetPath);
    return data.toString('base64');
  }

  public async deleteFiles(storedNames: readonly string[]): Promise<void> {
    for (const storedName of storedNames) {
      let targetPath: string;
      try {
        targetPath = this.resolveSafePath(storedName);
      } catch (err) {
        this.logger.warn('Skipped unsafe attachment filename during cleanup', { cause: err });
        continue;
      }

      try {
        await unlink(targetPath);
      } catch (err) {
        if (!isErrnoWithCode(err, 'ENOENT')) {
          this.logger.warn('Failed to unlink uploaded attachment', { storedName, cause: err });
        }
      }
    }
  }
}
