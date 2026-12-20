import type { VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { AlertCircle, Compass, Loader2 } from 'lucide-react';
import { isVisualBuildingStage, type DviePanelTab } from '../hooks/dvie-state-helpers';
import { AssetCardsStrip } from './AssetCardsStrip';
import { HierarchyExplorer } from './HierarchyExplorer';
import { InteractiveGraphCanvas } from './InteractiveGraphCanvas';

export interface VisualPanelBodyProps {
  readonly activeTab: DviePanelTab;
  readonly activeVisual: VisualPlan | null;
  readonly selectedNodeId: string | null;
  readonly visualStage: VisualStatusStage;
  readonly visualStageLabel: string;
  readonly onSelectNode: (nodeId: string | null) => void;
  readonly onSelectAssetNode: (nodeId: string) => void;
}

export function VisualPanelBody({
  activeTab,
  activeVisual,
  selectedNodeId,
  visualStage,
  visualStageLabel,
  onSelectNode,
  onSelectAssetNode,
}: VisualPanelBodyProps) {
  const isBuilding = isVisualBuildingStage(visualStage);

  return (
    <div className="dvie-panel-body">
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
              'Visual synthesis unavailable for this reply. Text chat remains active.'}
          </span>
        </div>
      ) : null}
      {!activeVisual && !isBuilding ? (
        <div className="dvie-empty-state">
          <Compass size={26} className="dvie-empty-state__icon" aria-hidden="true" />
          <p className="dvie-empty-state__title">No active visualization yet</p>
          <p className="dvie-empty-state__hint">
            Ask about an architecture, workflow, or pipeline, or click App Architecture above.
          </p>
        </div>
      ) : null}
      {activeVisual && activeTab === 'graph' ? (
        <InteractiveGraphCanvas
          plan={activeVisual}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
        />
      ) : null}
      {activeVisual && activeTab === 'hierarchy' ? (
        <HierarchyExplorer
          plan={activeVisual}
          selectedNodeId={selectedNodeId}
          onSelectNode={(id) => onSelectNode(id)}
        />
      ) : null}
      {activeVisual && activeTab === 'assets' ? (
        <AssetCardsStrip
          assets={activeVisual.assets}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectAssetNode}
        />
      ) : null}
    </div>
  );
}
