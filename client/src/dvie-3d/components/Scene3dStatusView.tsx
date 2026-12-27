import { AlertCircle, Box, Loader2 } from 'lucide-react';

export interface Scene3dStatusViewProps {
  readonly hasScene: boolean;
  readonly isGenerating: boolean;
  readonly error: string | null;
  readonly targetMessageId: string | null;
  readonly onGenerate: (messageId: string, force?: boolean) => void;
}

export function Scene3dStatusView({
  hasScene,
  isGenerating,
  error,
  targetMessageId,
  onGenerate,
}: Scene3dStatusViewProps) {
  return (
    <>
      {isGenerating ? (
        <div className="dvie-stage-banner" role="status" aria-live="polite">
          <Loader2 size={14} className="dvie-spin" aria-hidden="true" />
          <span>Generating interactive 3D runtime scene...</span>
        </div>
      ) : null}
      {error ? (
        <div className="dvie-3d-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
          {targetMessageId ? (
            <button
              type="button"
              className="dvie-3d-ctrl-btn"
              onClick={() => onGenerate(targetMessageId, true)}
            >
              Retry
            </button>
          ) : null}
        </div>
      ) : null}
      {!hasScene && !isGenerating ? (
        <div className="dvie-empty-state">
          <Box size={26} className="dvie-empty-state__icon" aria-hidden="true" />
          <p className="dvie-empty-state__title">Interactive 3D Runtime View</p>
          <p className="dvie-empty-state__hint">
            {targetMessageId
              ? 'Generate an interactive 3D simulation with animated flows and live toggles for this reply.'
              : 'Send a prompt first to generate an interactive 3D runtime scene for the reply.'}
          </p>
          {targetMessageId ? (
            <button
              type="button"
              className="btn-primary dvie-3d-cta"
              onClick={() => onGenerate(targetMessageId, false)}
            >
              Generate 3D Scene
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
