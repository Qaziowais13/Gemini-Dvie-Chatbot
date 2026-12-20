import type { SseEventMap, SseEventName } from '@gemini-clone/shared';
import type { Response } from 'express';
import type { SseEmitFn } from '../services/stream-turn-types.js';

export interface ISseWriter {
  sendEvent<K extends SseEventName>(event: K, payload: SseEventMap[K]): void;
  isClosed(): boolean;
  end(): void;
}

export interface SseLifecycleContext {
  readonly signal: AbortSignal;
  readonly beginStream: () => void;
  readonly emit: SseEmitFn;
}

export function createSseWriter(res: Response): ISseWriter {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const isClosed = (): boolean => res.writableEnded || res.destroyed;

  return {
    sendEvent<K extends SseEventName>(event: K, payload: SseEventMap[K]): void {
      if (isClosed()) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
    },
    isClosed,
    end(): void {
      if (!isClosed()) res.end();
    },
  };
}

export async function runWithSseLifecycle(
  res: Response,
  task: (ctx: SseLifecycleContext) => Promise<void>,
): Promise<void> {
  const abortController = new AbortController();
  const onClose = (): void => {
    if (!res.writableEnded) abortController.abort();
  };
  res.on('close', onClose);
  const state: { writer: ISseWriter | null } = { writer: null };

  try {
    await task({
      signal: abortController.signal,
      beginStream: () => {
        state.writer = createSseWriter(res);
      },
      emit: (event, payload) => state.writer?.sendEvent(event, payload),
    });
  } finally {
    res.off('close', onClose);
    state.writer?.end();
  }
}
