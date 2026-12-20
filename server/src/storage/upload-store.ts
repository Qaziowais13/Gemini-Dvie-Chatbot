import { unlink } from 'node:fs/promises';
import path from 'node:path';
import type { ILogger } from '../config/logger.js';
import { badRequestError } from '../errors/app-error.js';

export interface IUploadStore {
  resolveSafePath(storedName: string): string;
  deleteFiles(storedNames: readonly string[]): Promise<void>;
}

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
    const prefix = `${this.rootDir}${path.sep}`;
    if (!resolved.startsWith(prefix)) {
      throw badRequestError('Attachment path escapes uploads root.', 'VALIDATION_ERROR');
    }
    return resolved;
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
