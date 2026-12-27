import type { VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { Scene3dWorkspace } from '../../dvie-3d/components/Scene3dWorkspace';
import type { Scene3dState } from '../../dvie-3d/hooks/scene3d-state-types';
import type { DviePanelTab } from '../hooks/dvie-state-helpers';
import { AssetCardsStrip } from './AssetCardsStrip';
import { HierarchyExplorer } from './HierarchyExplorer';
import { InteractiveGraphCanvas } from './InteractiveGraphCanvas';
import { VisualPanelBanners } from './VisualPanelBanners';

export interface VisualPanelBodyProps {
  readonly activeTab: DviePanelTab;
  readonly activeVisual: VisualPlan | null;
  readonly selectedNodeId: string | null;
  readonly visualStage: VisualStatusStage;
  readonly visualStageLabel: string;
  readonly scene3d?: Scene3dState;
  readonly target3dMessageId?: string | null;
  readonly onSelectNode: (nodeId: string | null) => void;
  readonly onSelectAssetNode: (nodeId: string) => void;
}

export function VisualPanelBody({
  activeTab,
  activeVisual,
  selectedNodeId,
  visualStage,
  visualStageLabel,
  scene3d,
  target3dMessageId = null,
  onSelectNode,
  onSelectAssetNode,
}: VisualPanelBodyProps) {
  return (
    <div className="dvie-panel-body">
      {activeTab === '3d' && scene3d ? (
        <Scene3dWorkspace scene3d={scene3d} targetMessageId={target3dMessageId} />
      ) : (
        <>
          <VisualPanelBanners
            activeVisual={activeVisual}
            visualStage={visualStage}
            visualStageLabel={visualStageLabel}
          />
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
        </>
      )}
    </div>
  );
}
