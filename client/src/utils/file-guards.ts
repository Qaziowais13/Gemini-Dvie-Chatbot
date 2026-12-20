import { ALLOWED_MIME_TYPES, type AllowedMimeType } from '@gemini-clone/shared';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES_PER_MESSAGE = 3;
export const FILE_ACCEPT_ATTR =
  '.png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf';

const MIME_EXTENSIONS: Readonly<Record<AllowedMimeType, readonly string[]>> = {
  'image/png': ['png'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
};

export interface PendingAttachment {
  readonly id: string;
  readonly file: File;
  readonly previewUrl: string | null;
}

export interface FileValidationResult {
  readonly accepted: File[];
  readonly errors: string[];
}

export function isAllowedMimeType(mime: string): mime is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mime.trim().toLowerCase());
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function extractPastedImages(items: DataTransferItemList | undefined): File[] {
  const pasted: File[] = [];
  for (const item of Array.from(items ?? [])) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) pasted.push(file);
    }
  }
  return pasted;
}

export function validateSelectedFiles(
  incoming: readonly File[],
  existingCount: number,
): FileValidationResult {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of incoming) {
    if (existingCount + accepted.length >= MAX_FILES_PER_MESSAGE) {
      errors.push(`You can attach up to ${MAX_FILES_PER_MESSAGE} files per message.`);
      break;
    }
    const mime = file.type.trim().toLowerCase();
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!isAllowedMimeType(mime)) {
      errors.push(`"${file.name}" is unsupported. Use PNG, JPEG, WebP, or PDF.`);
      continue;
    }
    if (!MIME_EXTENSIONS[mime].includes(ext)) {
      errors.push(`"${file.name}" extension does not match its file type.`);
      continue;
    }
    if (file.size <= 0) {
      errors.push(`"${file.name}" is empty and cannot be attached.`);
      continue;
    }
    if (file.size > MAX_FILE_BYTES) {
      errors.push(`"${file.name}" exceeds the 10 MB file size limit.`);
      continue;
    }
    accepted.push(file);
  }

  return { accepted, errors };
}
