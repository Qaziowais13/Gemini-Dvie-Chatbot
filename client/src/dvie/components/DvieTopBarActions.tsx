import type { DvieAssistantState } from '@gemini-clone/shared';
import { PanelRight, PanelRightClose } from 'lucide-react';
import { AssistantStatusPill } from './AssistantStatusPill';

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
  return (
    <>
      <AssistantStatusPill state={assistantState} detailLabel={visualStageLabel} />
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
    </>
  );
}
