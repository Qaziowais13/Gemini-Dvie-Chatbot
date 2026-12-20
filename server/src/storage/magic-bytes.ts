import type { AllowedMimeType } from '@gemini-clone/shared';

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const JPEG_SIG = [0xff, 0xd8, 0xff] as const;
const PDF_SIG = [0x25, 0x50, 0x44, 0x46, 0x2d] as const;

export const MIME_EXTENSIONS: Readonly<Record<AllowedMimeType, readonly string[]>> = {
  'image/png': ['png'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
};

export const CANONICAL_EXTENSION: Readonly<Record<AllowedMimeType, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

function matchesBytes(buf: Buffer, offset: number, sig: readonly number[]): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i += 1) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

export function detectMagicMime(buf: Buffer): AllowedMimeType | null {
  if (matchesBytes(buf, 0, PNG_SIG)) return 'image/png';
  if (matchesBytes(buf, 0, JPEG_SIG)) return 'image/jpeg';
  if (matchesBytes(buf, 0, PDF_SIG)) return 'application/pdf';
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}
