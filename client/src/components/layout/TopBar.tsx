import { Menu, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Theme } from '../../hooks/use-theme';
import { ThemeToggle } from './ThemeToggle';

export interface TopBarProps {
  readonly activeTitle: string | null;
  readonly theme: Theme;
  readonly modelSelector?: ReactNode;
  readonly rightActions?: ReactNode;
  readonly onToggleTheme: () => void;
  readonly onToggleSidebar: () => void;
}

export function TopBar({
  activeTitle,
  theme,
  modelSelector,
  rightActions,
  onToggleTheme,
  onToggleSidebar,
}: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="top-bar__left">
        <button
          type="button"
          className="icon-btn top-bar__menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <div className="top-bar__brand">
          <Sparkles size={18} className="brand-spark" aria-hidden="true" />
          <h1 className="top-bar__heading">Gemini</h1>
        </div>
        {activeTitle ? (
          <span className="top-bar__thread" title={activeTitle}>
            {activeTitle}
          </span>
        ) : null}
      </div>
      <div className="top-bar__right">
        {rightActions}
        {modelSelector}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
