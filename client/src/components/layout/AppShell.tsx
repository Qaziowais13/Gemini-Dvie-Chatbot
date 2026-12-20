import type { ReactNode } from 'react';

export interface AppShellProps {
  readonly sidebarOpen: boolean;
  readonly onCloseSidebar: () => void;
  readonly sidebar: ReactNode;
  readonly topBar: ReactNode;
  readonly errorBanner: ReactNode;
  readonly main?: ReactNode;
  readonly composer?: ReactNode;
  readonly visualPanel?: ReactNode;
  readonly backgroundLayer?: ReactNode;
}

export function AppShell({
  sidebarOpen,
  onCloseSidebar,
  sidebar,
  topBar,
  errorBanner,
  main,
  composer,
  visualPanel,
  backgroundLayer,
}: AppShellProps) {
  return (
    <div className="app-shell">
      {backgroundLayer}
      {sidebarOpen ? (
        <div className="sidebar-backdrop" onClick={onCloseSidebar} aria-hidden="true" />
      ) : null}
      <aside
        className={`sidebar-drawer${sidebarOpen ? ' sidebar-drawer--open' : ''}`}
        aria-label="Conversations sidebar"
      >
        {sidebar}
      </aside>
      <div className="workspace-column">
        {topBar}
        {errorBanner}
        {visualPanel ? (
          visualPanel
        ) : (
          <>
            <main className="chat-stage">{main}</main>
            <div className="composer-dock">{composer}</div>
          </>
        )}
      </div>
    </div>
  );
}
