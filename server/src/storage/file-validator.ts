import path from 'node:path';
import { ALLOWED_MIME_TYPES, type AllowedMimeType } from '@gemini-clone/shared';
import { AppError } from '../errors/app-error.js';
import { CANONICAL_EXTENSION, detectMagicMime, MIME_EXTENSIONS } from './magic-bytes.js';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_MESSAGE = 3;
export const MAX_DISPLAY_NAME_LENGTH = 120;

export interface RawUploadedFile {
  readonly originalName: string;
  readonly mimeType: string;
  readonly buffer: Buffer;
}

export interface ValidatedUploadFile {
  readonly originalName: string;
  readonly mimeType: AllowedMimeType;
  readonly extension: string;
  readonly byteSize: number;
  readonly buffer: Buffer;
}

function isAllowedMime(value: string): value is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(value);
}

export function sanitizeDisplayName(rawName: string): string {
  const leaf = rawName.split(/[/\\]+/).pop() ?? '';
  const withoutControls = Array.from(leaf)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 0x20 && code !== 0x7f;
    })
    .join('');
  const cleaned = withoutControls.replace(/\s+/g, ' ').trim();
  const safe = cleaned.replace(/^\.+/, '').trim();
  return safe.slice(0, MAX_DISPLAY_NAME_LENGTH).trim() || 'attachment';
}

export function validateUploadedFile(file: RawUploadedFile): ValidatedUploadFile {
  if (file.buffer.length === 0) {
    throw new AppError(400, 'INVALID_FILE', 'Uploaded file must not be empty.', false);
  }
  if (file.buffer.length > MAX_FILE_BYTES) {
    throw new AppError(
      413,
      'FILE_TOO_LARGE',
      'Each uploaded file must be 10 MB or smaller.',
      false,
    );
  }

  const declaredMime = file.mimeType.trim().toLowerCase();
  if (!isAllowedMime(declaredMime)) {
    throw new AppError(
      400,
      'INVALID_FILE',
      'Unsupported file type. Use PNG, JPEG, WebP, or PDF.',
      false,
    );
  }

  const displayName = sanitizeDisplayName(file.originalName);
  const ext = path.extname(displayName).slice(1).toLowerCase();
  const validExts = MIME_EXTENSIONS[declaredMime];
  if (!ext || !validExts.includes(ext)) {
    throw new AppError(400, 'INVALID_FILE', 'File extension does not match its media type.', false);
  }

  const detectedMime = detectMagicMime(file.buffer);
  if (detectedMime !== declaredMime) {
    throw new AppError(
      400,
      'INVALID_FILE',
      'File contents do not match the declared file type.',
      false,
    );
  }

  return {
    originalName: displayName,
    mimeType: declaredMime,
    extension: CANONICAL_EXTENSION[declaredMime],
    byteSize: file.buffer.length,
    buffer: file.buffer,
  };
}

export function validateUploadedFiles(files: readonly RawUploadedFile[]): ValidatedUploadFile[] {
  if (files.length > MAX_FILES_PER_MESSAGE) {
    throw new AppError(
      413,
      'FILE_TOO_LARGE',
      'A maximum of 3 files may be attached per message.',
      false,
    );
  }
  return files.map(validateUploadedFile);
}
