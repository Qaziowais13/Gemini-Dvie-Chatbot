import type { DvieMode, VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { useState } from 'react';
import type { DviePanelTab } from '../hooks/dvie-state-helpers';
import { VisualPanelBody } from './VisualPanelBody';
import { VisualPanelHeader } from './VisualPanelHeader';

const TABS: readonly { readonly id: DviePanelTab; readonly label: string }[] = [
  { id: 'graph', label: 'Graph' },
  { id: 'hierarchy', label: 'Hierarchy' },
  { id: 'assets', label: 'Assets' },
];

export interface VisualWorkspacePanelProps {
  readonly activeVisual: VisualPlan | null;
  readonly selectedNodeId: string | null;
  readonly visualStage: VisualStatusStage;
  readonly visualStageLabel: string;
  readonly dvieMode: DvieMode;
  readonly isFullscreen: boolean;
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

  return (
    <section className="dvie-panel" aria-label="Dynamic Visual Intelligence Workspace">
      <VisualPanelHeader
        dvieMode={dvieMode}
        isFullscreen={isFullscreen}
        onChangeMode={onChangeMode}
        onLoadSelfArch={onLoadSelfArch}
        onToggleFullscreen={onToggleFullscreen}
        onClose={onClose}
      />
      {activeVisual ? (
        <div className="dvie-panel-tabs" role="tablist" aria-label="Visualization views">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`dvie-tab-btn${activeTab === tab.id ? ' dvie-tab-btn--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.id === 'assets' ? ` (${activeVisual.assets.length})` : ''}
            </button>
          ))}
        </div>
      ) : null}
      <VisualPanelBody
        activeTab={activeTab}
        activeVisual={activeVisual}
        selectedNodeId={selectedNodeId}
        visualStage={visualStage}
        visualStageLabel={visualStageLabel}
        onSelectNode={onSelectNode}
        onSelectAssetNode={handleSelectAssetNode}
      />
    </section>
  );
}
