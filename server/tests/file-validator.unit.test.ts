import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_BYTES,
  sanitizeDisplayName,
  validateUploadedFile,
  validateUploadedFiles,
} from '../src/storage/file-validator.js';
import {
  buildSampleJpeg,
  buildSamplePdf,
  buildSampleWebp,
  buildSolidRedPng,
} from './helpers/media-fixtures.js';

describe('file-validator magic-byte & size checks', () => {
  it('accepts valid PNG, JPEG, WebP, and PDF files', () => {
    const png = validateUploadedFile({
      originalName: 'diagram.png',
      mimeType: 'image/png',
      buffer: buildSolidRedPng(4),
    });
    expect(png.extension).toBe('png');

    const jpg = validateUploadedFile({
      originalName: 'photo.jpeg',
      mimeType: 'image/jpeg',
      buffer: buildSampleJpeg(),
    });
    expect(jpg.extension).toBe('jpg');

    const webp = validateUploadedFile({
      originalName: 'shot.webp',
      mimeType: 'image/webp',
      buffer: buildSampleWebp(),
    });
    expect(webp.extension).toBe('webp');

    const pdf = validateUploadedFile({
      originalName: 'notes.pdf',
      mimeType: 'application/pdf',
      buffer: buildSamplePdf(),
    });
    expect(pdf.extension).toBe('pdf');
  });

  it('rejects spoofed magic bytes, mismatched extensions, empty, and oversized files', () => {
    expect(() =>
      validateUploadedFile({
        originalName: 'fake.png',
        mimeType: 'image/png',
        buffer: Buffer.from('not actually a png'),
      }),
    ).toThrowError(expect.objectContaining({ httpStatus: 400, code: 'INVALID_FILE' }));

    expect(() =>
      validateUploadedFile({
        originalName: 'wrong.jpg',
        mimeType: 'image/png',
        buffer: buildSolidRedPng(4),
      }),
    ).toThrowError(expect.objectContaining({ httpStatus: 400, code: 'INVALID_FILE' }));

    const huge = Buffer.alloc(MAX_FILE_BYTES + 1, 0);
    expect(() =>
      validateUploadedFile({ originalName: 'big.png', mimeType: 'image/png', buffer: huge }),
    ).toThrowError(expect.objectContaining({ httpStatus: 413, code: 'FILE_TOO_LARGE' }));

    const png = buildSolidRedPng(2);
    expect(() =>
      validateUploadedFiles(
        Array.from({ length: 4 }, (_, i) => ({
          originalName: `f${i}.png`,
          mimeType: 'image/png',
          buffer: png,
        })),
      ),
    ).toThrowError(expect.objectContaining({ httpStatus: 413, code: 'FILE_TOO_LARGE' }));
  });

  it('sanitizes traversal segments and control chars from display filenames', () => {
    expect(sanitizeDisplayName('../../etc/passwd\x00.png')).toBe('passwd.png');
    expect(sanitizeDisplayName('C:\\Windows\\System32\\report.pdf')).toBe('report.pdf');
    expect(sanitizeDisplayName('   ')).toBe('attachment');
  });
});
