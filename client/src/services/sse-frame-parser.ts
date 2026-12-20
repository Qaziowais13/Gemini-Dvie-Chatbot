export interface RawSseFrame {
  readonly event: string;
  readonly data: string;
}

export interface SseFrameBuffer {
  push(chunk: string): RawSseFrame[];
  flush(): RawSseFrame[];
}

function parseFrameBlock(block: string): RawSseFrame | null {
  const lines = block.split('\n');
  let event = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  if (dataLines.length === 0) return null;
  return { event, data: dataLines.join('\n') };
}

export function createSseFrameBuffer(): SseFrameBuffer {
  let buffer = '';

  const extractFrames = (includeTrailing: boolean): RawSseFrame[] => {
    const normalized = buffer.replace(/\r\n/g, '\n');
    const parts = normalized.split('\n\n');
    buffer = includeTrailing ? '' : (parts.pop() ?? '');

    const frames: RawSseFrame[] = [];
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const frame = parseFrameBlock(trimmed);
      if (frame) frames.push(frame);
    }
    return frames;
  };

  return {
    push(chunk: string): RawSseFrame[] {
      buffer += chunk;
      return extractFrames(false);
    },
    flush(): RawSseFrame[] {
      return extractFrames(true);
    },
  };
}
