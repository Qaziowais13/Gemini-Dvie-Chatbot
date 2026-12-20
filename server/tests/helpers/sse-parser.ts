export interface ParsedSseEvent {
  readonly event: string;
  readonly data: Record<string, unknown>;
}

export function parseSseStream(raw: string): ParsedSseEvent[] {
  const frames = raw
    .split('\n\n')
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  return frames.map((frame) => {
    let event = 'message';
    let dataRaw = '{}';
    for (const line of frame.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      if (line.startsWith('data:')) dataRaw = line.slice(5).trim();
    }
    return { event, data: JSON.parse(dataRaw) as Record<string, unknown> };
  });
}
