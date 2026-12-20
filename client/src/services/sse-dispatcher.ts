import type {
  SseDeltaEvent,
  SseDoneEvent,
  SseErrorEvent,
  SseMetaEvent,
  SseThinkingEvent,
  SseTitleEvent,
  SseVisualPlanEvent,
  SseVisualStatusEvent,
} from '@gemini-clone/shared';
import type { RawSseFrame } from './sse-frame-parser';

export interface SseStreamHandlers {
  readonly onMeta?: (payload: SseMetaEvent) => void;
  readonly onThinking?: (payload: SseThinkingEvent) => void;
  readonly onDelta?: (payload: SseDeltaEvent) => void;
  readonly onTitle?: (payload: SseTitleEvent) => void;
  readonly onVisualStatus?: (payload: SseVisualStatusEvent) => void;
  readonly onVisualPlan?: (payload: SseVisualPlanEvent) => void;
  readonly onDone?: (payload: SseDoneEvent) => void;
  readonly onError?: (payload: SseErrorEvent) => void;
}

export function dispatchSseFrame(frame: RawSseFrame, handlers: SseStreamHandlers): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(frame.data);
  } catch {
    return;
  }

  switch (frame.event) {
    case 'meta':
      handlers.onMeta?.(parsed as SseMetaEvent);
      break;
    case 'thinking':
      handlers.onThinking?.(parsed as SseThinkingEvent);
      break;
    case 'delta':
      handlers.onDelta?.(parsed as SseDeltaEvent);
      break;
    case 'title':
      handlers.onTitle?.(parsed as SseTitleEvent);
      break;
    case 'visual_status':
      handlers.onVisualStatus?.(parsed as SseVisualStatusEvent);
      break;
    case 'visual_plan':
      handlers.onVisualPlan?.(parsed as SseVisualPlanEvent);
      break;
    case 'done':
      handlers.onDone?.(parsed as SseDoneEvent);
      break;
    case 'error':
      handlers.onError?.(parsed as SseErrorEvent);
      break;
    default:
      break;
  }
}
