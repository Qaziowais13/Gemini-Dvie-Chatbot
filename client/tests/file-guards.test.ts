import { describe, expect, it } from 'vitest';
import { formatBytes, MAX_FILE_BYTES, validateSelectedFiles } from '../src/utils/file-guards';

function makeFile(name: string, type: string, size = 128): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('client file-guards', () => {
  it('accepts valid PNG, JPEG, WebP, and PDF files within limits', () => {
    const files = [
      makeFile('chart.png', 'image/png', 2048),
      makeFile('scan.pdf', 'application/pdf', 4096),
      makeFile('photo.webp', 'image/webp', 1024),
    ];
    const result = validateSelectedFiles(files, 0);
    expect(result.accepted).toHaveLength(3);
    expect(result.errors).toHaveLength(0);
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
  });

  it('rejects unsupported MIME, mismatched extension, oversized, and >3 files', () => {
    const badMime = validateSelectedFiles([makeFile('notes.txt', 'text/plain')], 0);
    expect(badMime.accepted).toHaveLength(0);
    expect(badMime.errors[0]).toContain('unsupported');

    const badExt = validateSelectedFiles([makeFile('photo.jpg', 'image/png')], 0);
    expect(badExt.accepted).toHaveLength(0);
    expect(badExt.errors[0]).toContain('extension');

    const oversized = makeFile('huge.png', 'image/png', 16);
    Object.defineProperty(oversized, 'size', { value: MAX_FILE_BYTES + 1 });
    const overRes = validateSelectedFiles([oversized], 0);
    expect(overRes.accepted).toHaveLength(0);
    expect(overRes.errors[0]).toContain('10 MB');

    const tooMany = validateSelectedFiles(
      [makeFile('a.png', 'image/png'), makeFile('b.png', 'image/png')],
      2,
    );
    expect(tooMany.accepted).toHaveLength(1);
    expect(tooMany.errors[0]).toContain('up to 3');
  });
});
