import type { DvieAssistantState } from '@gemini-clone/shared';
import { Palette, PanelRight, PanelRightClose } from 'lucide-react';
import { useState } from 'react';
import { useInterfacePrefs } from '../hooks/use-interface-prefs';
import { AssistantStatusPill } from './AssistantStatusPill';
import { CustomizeInterfaceModal } from './CustomizeInterfaceModal';

export interface DvieTopBarActionsProps {
  readonly assistantState: DvieAssistantState;
  readonly visualStageLabel: string;
  readonly panelOpen: boolean;
  readonly onTogglePanel: () => void;
}

export function DvieTopBarActions({
  assistantState,
  visualStageLabel,
  panelOpen,
  onTogglePanel,
}: DvieTopBarActionsProps) {
  const uiPrefs = useInterfacePrefs();
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const openCustomize = () => {
    uiPrefs.startPreview();
    setCustomizeOpen(true);
  };

  const handleApply = () => {
    uiPrefs.applyPrefs();
    setCustomizeOpen(false);
  };

  const handleCancel = () => {
    uiPrefs.cancelPreview();
    setCustomizeOpen(false);
  };

  return (
    <>
      <AssistantStatusPill state={assistantState} detailLabel={visualStageLabel} />
      <button
        type="button"
        className="dvie-topbar-toggle"
        onClick={openCustomize}
        aria-label="Customize Interface"
        title="Customize Interface"
      >
        <Palette size={14} aria-hidden="true" />
        <span>Customize</span>
      </button>
      <button
        type="button"
        className={`dvie-topbar-toggle${panelOpen ? ' dvie-topbar-toggle--open' : ''}`}
        onClick={onTogglePanel}
        aria-pressed={panelOpen}
        aria-label={panelOpen ? 'Hide visual workspace' : 'Open visual workspace'}
        title={panelOpen ? 'Hide visual workspace' : 'Open visual workspace'}
      >
        {panelOpen ? (
          <PanelRightClose size={15} aria-hidden="true" />
        ) : (
          <PanelRight size={15} aria-hidden="true" />
        )}
        <span>Visuals</span>
      </button>
      <CustomizeInterfaceModal
        open={customizeOpen}
        prefs={uiPrefs.prefs}
        onChange={uiPrefs.updatePreview}
        onApply={handleApply}
        onCancel={handleCancel}
        onReset={uiPrefs.resetDefaults}
      />
    </>
  );
}
