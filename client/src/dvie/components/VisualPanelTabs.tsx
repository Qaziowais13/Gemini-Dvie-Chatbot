import type { DviePanelTab } from '../hooks/dvie-state-helpers';

const TABS: readonly { readonly id: DviePanelTab; readonly label: string }[] = [
  { id: 'graph', label: 'Graph' },
  { id: 'hierarchy', label: 'Hierarchy' },
  { id: 'assets', label: 'Assets' },
  { id: '3d', label: '3D' },
];

export interface VisualPanelTabsProps {
  readonly activeTab: DviePanelTab;
  readonly assetCount: number;
  readonly onSelectTab: (tab: DviePanelTab) => void;
}

export function VisualPanelTabs({ activeTab, assetCount, onSelectTab }: VisualPanelTabsProps) {
  return (
    <div className="dvie-panel-tabs" role="tablist" aria-label="Visualization views">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          className={`dvie-tab-btn${activeTab === tab.id ? ' dvie-tab-btn--active' : ''}`}
          onClick={() => onSelectTab(tab.id)}
        >
          {tab.label}
          {tab.id === 'assets' ? ` (${assetCount})` : ''}
        </button>
      ))}
    </div>
  );
}
