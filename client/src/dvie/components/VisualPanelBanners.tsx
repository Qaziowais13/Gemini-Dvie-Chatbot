import type { VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { AlertCircle, Compass, Loader2 } from 'lucide-react';
import { isVisualBuildingStage } from '../hooks/dvie-state-helpers';

export interface VisualPanelBannersProps {
  readonly activeVisual: VisualPlan | null;
  readonly visualStage: VisualStatusStage;
  readonly visualStageLabel: string;
}

export function VisualPanelBanners({
  activeVisual,
  visualStage,
  visualStageLabel,
}: VisualPanelBannersProps) {
  const isBuilding = isVisualBuildingStage(visualStage);

  return (
    <>
      {isBuilding ? (
        <div className="dvie-stage-banner" role="status" aria-live="polite">
          <Loader2 size={14} className="dvie-spin" aria-hidden="true" />
          <span>{visualStageLabel || 'Building visual diagram...'}</span>
        </div>
      ) : null}
      {visualStage === 'unavailable' ? (
        <div className="dvie-unavailable-banner" role="status">
          <AlertCircle size={14} aria-hidden="true" />
          <span>
            {visualStageLabel ||
              'Visual unavailable for the latest reply — text answer is complete.'}
          </span>
        </div>
      ) : null}
      {visualStage === 'skipped' && activeVisual ? (
        <div className="dvie-unavailable-banner" role="status">
          <AlertCircle size={14} aria-hidden="true" />
          <span>
            Latest reply is text-only — switch to Explore or ask for a diagram to generate a new
            visual.
          </span>
        </div>
      ) : null}
      {!activeVisual && !isBuilding ? (
        <div className="dvie-empty-state">
          <Compass size={26} className="dvie-empty-state__icon" aria-hidden="true" />
          <p className="dvie-empty-state__title">No active visualization yet</p>
          <p className="dvie-empty-state__hint">
            Ask about an architecture, workflow, or pipeline, or click App Architecture or 3D View
            above.
          </p>
        </div>
      ) : null}
    </>
  );
}
