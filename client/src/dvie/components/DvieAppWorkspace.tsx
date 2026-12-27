import type { ReactNode } from 'react';
import type { Scene3dState } from '../../dvie-3d/hooks/scene3d-state-types';
import { SELF_ARCH_KEY } from '../hooks/dvie-state-helpers';
import type { DvieState } from '../hooks/use-dvie-state';
import { AmbientBackground } from './AmbientBackground';
import { DvieWorkspaceHost } from './DvieWorkspaceHost';
import { VisualWorkspacePanel } from './VisualWorkspacePanel';

export type DvieWorkspaceState = DvieState & {
  readonly scene3d?: Scene3dState;
  readonly latestAssistantMessageId?: string | null;
};

export interface DvieAppWorkspaceProps {
  readonly dvie: DvieWorkspaceState;
  readonly chatMain: ReactNode;
  readonly composer: ReactNode;
}

export function DvieAppWorkspace({ dvie, chatMain, composer }: DvieAppWorkspaceProps) {
  const target3dMessageId =
    dvie.activeMessageId && dvie.activeMessageId !== SELF_ARCH_KEY
      ? dvie.activeMessageId
      : (dvie.latestAssistantMessageId ?? null);

  return (
    <DvieWorkspaceHost
      panelOpen={dvie.panelOpen}
      isFullscreen={dvie.isFullscreen}
      mobileTab={dvie.mobileTab}
      onSelectMobileTab={dvie.setMobileTab}
      onExitFullscreen={() => dvie.setIsFullscreen(false)}
      backgroundLayer={<AmbientBackground />}
      chatMain={chatMain}
      composer={composer}
      visualPanel={
        <VisualWorkspacePanel
          activeVisual={dvie.activeVisual}
          selectedNodeId={dvie.selectedNodeId}
          visualStage={dvie.visualStage}
          visualStageLabel={dvie.visualStageLabel}
          dvieMode={dvie.dvieMode}
          isFullscreen={dvie.isFullscreen}
          scene3d={dvie.scene3d}
          target3dMessageId={target3dMessageId}
          onChangeMode={dvie.setDvieMode}
          onLoadSelfArch={() => void dvie.loadSelfArchitecture()}
          onSelectNode={dvie.setSelectedNodeId}
          onToggleFullscreen={() => dvie.setIsFullscreen((f) => !f)}
          onClose={() => {
            dvie.setIsFullscreen(false);
            dvie.setPanelOpen(false);
          }}
        />
      }
    />
  );
}
