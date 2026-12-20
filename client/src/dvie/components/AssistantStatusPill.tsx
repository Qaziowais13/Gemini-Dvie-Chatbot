import type { DvieAssistantState } from '@gemini-clone/shared';
import { AlertCircle, CheckCircle2, Cpu, Loader2, Sparkles } from 'lucide-react';

export interface AssistantStatusPillProps {
  readonly state: DvieAssistantState;
  readonly detailLabel?: string;
}

const LABELS: Readonly<Record<DvieAssistantState, string>> = {
  idle: 'Idle',
  processing: 'Processing...',
  streaming: 'Responding...',
  visualizing: 'Building visual...',
  completed: 'Ready',
  error: 'Error',
};

function renderStateIcon(state: DvieAssistantState) {
  switch (state) {
    case 'processing':
    case 'streaming':
      return <Loader2 size={13} className="dvie-spin" aria-hidden="true" />;
    case 'visualizing':
      return <Cpu size={13} className="dvie-pulse-icon" aria-hidden="true" />;
    case 'completed':
      return <CheckCircle2 size={13} aria-hidden="true" />;
    case 'error':
      return <AlertCircle size={13} aria-hidden="true" />;
    default:
      return <Sparkles size={13} aria-hidden="true" />;
  }
}

export function AssistantStatusPill({ state, detailLabel }: AssistantStatusPillProps) {
  const label = LABELS[state];
  return (
    <span
      className={`dvie-status-pill dvie-status-pill--${state}`}
      role="status"
      aria-live="polite"
      aria-label={`Assistant status: ${label}`}
      title={detailLabel || label}
    >
      {renderStateIcon(state)}
      <span className="dvie-status-pill__text">{label}</span>
    </span>
  );
}
