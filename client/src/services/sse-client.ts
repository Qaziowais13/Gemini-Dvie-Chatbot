import { ClientApiError, parseApiErrorPayload } from './http-client';
import { dispatchSseFrame, type SseStreamHandlers } from './sse-dispatcher';
import { createSseFrameBuffer } from './sse-frame-parser';

export type { SseStreamHandlers } from './sse-dispatcher';

async function readErrorResponse(response: Response): Promise<ClientApiError> {
  let raw: unknown = null;
  try {
    raw = await response.json();
  } catch {
    raw = null;
  }
  return parseApiErrorPayload(raw, response.status);
}

export async function streamSsePost(
  url: string,
  body: Record<string, unknown> | FormData,
  handlers: SseStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const isMultipart = body instanceof FormData;
  const headers: Record<string, string> = isMultipart
    ? { Accept: 'text/event-stream' }
    : { 'Content-Type': 'application/json', Accept: 'text/event-stream' };

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: isMultipart ? body : JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw await readErrorResponse(response);
  }
  if (!response.body) {
    throw new ClientApiError(502, 'UPSTREAM_ERROR', 'Empty stream response from server.', true);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  const frameBuffer = createSseFrameBuffer();

  try {
    while (true) {
      if (signal?.aborted) break;
      const { value, done } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      for (const frame of frameBuffer.push(chunk)) {
        dispatchSseFrame(frame, handlers);
      }
    }
    const tail = decoder.decode();
    if (tail) {
      for (const frame of frameBuffer.push(tail)) {
        dispatchSseFrame(frame, handlers);
      }
    }
    for (const frame of frameBuffer.flush()) {
      dispatchSseFrame(frame, handlers);
    }
  } finally {
    reader.releaseLock();
  }
}
