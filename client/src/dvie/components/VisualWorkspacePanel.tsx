import type { DvieMode, VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { useState } from 'react';
import type { Scene3dState } from '../../dvie-3d/hooks/scene3d-state-types';
import type { DviePanelTab } from '../hooks/dvie-state-helpers';
import { VisualPanelBody } from './VisualPanelBody';
import { VisualPanelHeader } from './VisualPanelHeader';
import { VisualPanelTabs } from './VisualPanelTabs';

export interface VisualWorkspacePanelProps {
  readonly activeVisual: VisualPlan | null;
  readonly selectedNodeId: string | null;
  readonly visualStage: VisualStatusStage;
  readonly visualStageLabel: string;
  readonly dvieMode: DvieMode;
  readonly isFullscreen: boolean;
  readonly scene3d?: Scene3dState;
  readonly target3dMessageId?: string | null;
  readonly onChangeMode: (mode: DvieMode) => void;
  readonly onLoadSelfArch: () => void;
  readonly onSelectNode: (nodeId: string | null) => void;
  readonly onToggleFullscreen: () => void;
  readonly onClose: () => void;
}

export function VisualWorkspacePanel({
  activeVisual,
  selectedNodeId,
  visualStage,
  visualStageLabel,
  dvieMode,
  isFullscreen,
  scene3d,
  target3dMessageId = null,
  onChangeMode,
  onLoadSelfArch,
  onSelectNode,
  onToggleFullscreen,
  onClose,
}: VisualWorkspacePanelProps) {
  const [activeTab, setActiveTab] = useState<DviePanelTab>('graph');

  const handleSelectAssetNode = (nodeId: string) => {
    onSelectNode(nodeId);
    setActiveTab('graph');
  };

  const handleLoadSelfArch = () => {
    setActiveTab('graph');
    onLoadSelfArch();
  };

  const handleOpen3dView = () => {
    setActiveTab('3d');
    if (scene3d && target3dMessageId && scene3d.activeMessageId !== target3dMessageId) {
      void scene3d.generateForMessage(target3dMessageId);
    }
  };

  const showTabs = Boolean(activeVisual) || activeTab === '3d' || Boolean(scene3d?.activeScene);

  return (
    <section className="dvie-panel" aria-label="Dynamic Visual Intelligence Workspace">
      <VisualPanelHeader
        dvieMode={dvieMode}
        isFullscreen={isFullscreen}
        is3dActive={activeTab === '3d'}
        onChangeMode={onChangeMode}
        onLoadSelfArch={handleLoadSelfArch}
        onOpen3dView={scene3d ? handleOpen3dView : undefined}
        onToggleFullscreen={onToggleFullscreen}
        onClose={onClose}
      />
      {showTabs ? (
        <VisualPanelTabs
          activeTab={activeTab}
          assetCount={activeVisual?.assets.length ?? 0}
          onSelectTab={setActiveTab}
        />
      ) : null}
      <VisualPanelBody
        activeTab={activeTab}
        activeVisual={activeVisual}
        selectedNodeId={selectedNodeId}
        visualStage={visualStage}
        visualStageLabel={visualStageLabel}
        scene3d={scene3d}
        target3dMessageId={target3dMessageId}
        onSelectNode={onSelectNode}
        onSelectAssetNode={handleSelectAssetNode}
      />
    </section>
  );
}
