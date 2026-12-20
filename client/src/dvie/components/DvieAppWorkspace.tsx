import type { ReactNode } from 'react';
import type { DvieState } from '../hooks/use-dvie-state';
import { AmbientBackground } from './AmbientBackground';
import { DvieWorkspaceHost } from './DvieWorkspaceHost';
import { VisualWorkspacePanel } from './VisualWorkspacePanel';

export interface DvieAppWorkspaceProps {
  readonly dvie: DvieState;
  readonly chatMain: ReactNode;
  readonly composer: ReactNode;
}

export function DvieAppWorkspace({ dvie, chatMain, composer }: DvieAppWorkspaceProps) {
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
