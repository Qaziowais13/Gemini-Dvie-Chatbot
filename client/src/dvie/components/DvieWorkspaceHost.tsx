import { MessageSquare, Network } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import type { DvieMobileTab } from '../hooks/dvie-state-helpers';

export interface DvieWorkspaceHostProps {
  readonly panelOpen: boolean;
  readonly isFullscreen: boolean;
  readonly mobileTab: DvieMobileTab;
  readonly onSelectMobileTab: (tab: DvieMobileTab) => void;
  readonly onExitFullscreen: () => void;
  readonly chatMain: ReactNode;
  readonly composer: ReactNode;
  readonly visualPanel: ReactNode;
  readonly backgroundLayer?: ReactNode;
}

export function DvieWorkspaceHost({
  panelOpen,
  isFullscreen,
  mobileTab,
  onSelectMobileTab,
  onExitFullscreen,
  chatMain,
  composer,
  visualPanel,
  backgroundLayer,
}: DvieWorkspaceHostProps) {
  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExitFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen, onExitFullscreen]);

  const splitClass = panelOpen
    ? `dvie-workspace-host dvie-workspace-host--split dvie-mobile-tab--${mobileTab}`
    : 'dvie-workspace-host';

  return (
    <div className={splitClass}>
      {backgroundLayer}
      {panelOpen && !isFullscreen ? (
        <div className="dvie-mobile-switcher" role="tablist" aria-label="Workspace pane">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'chat'}
            className={`dvie-mobile-tab${mobileTab === 'chat' ? ' dvie-mobile-tab--active' : ''}`}
            onClick={() => onSelectMobileTab('chat')}
          >
            <MessageSquare size={14} aria-hidden="true" />
            <span>Chat</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'visual'}
            className={`dvie-mobile-tab${mobileTab === 'visual' ? ' dvie-mobile-tab--active' : ''}`}
            onClick={() => onSelectMobileTab('visual')}
          >
            <Network size={14} aria-hidden="true" />
            <span>Visual</span>
          </button>
        </div>
      ) : null}
      <div className="dvie-chat-pane">
        <main className="chat-stage">{chatMain}</main>
        <div className="composer-dock">{composer}</div>
      </div>
      {panelOpen ? (
        <aside
          className={`dvie-visual-pane${isFullscreen ? ' dvie-visual-pane--fullscreen' : ''}`}
          aria-label={isFullscreen ? 'Fullscreen visual workspace' : 'Visual workspace pane'}
        >
          {visualPanel}
        </aside>
      ) : null}
    </div>
  );
}
