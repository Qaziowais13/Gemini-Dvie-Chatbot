import type { DvieMode } from '@gemini-clone/shared';
import { Box, Layers, Maximize2, Minimize2, Network, X } from 'lucide-react';

const MODES: readonly { readonly id: DvieMode; readonly label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'explore', label: 'Explore' },
  { id: 'off', label: 'Off' },
];

export interface VisualPanelHeaderProps {
  readonly dvieMode: DvieMode;
  readonly isFullscreen: boolean;
  readonly is3dActive?: boolean;
  readonly onChangeMode: (mode: DvieMode) => void;
  readonly onLoadSelfArch: () => void;
  readonly onOpen3dView?: () => void;
  readonly onToggleFullscreen: () => void;
  readonly onClose: () => void;
}

export function VisualPanelHeader({
  dvieMode,
  isFullscreen,
  is3dActive = false,
  onChangeMode,
  onLoadSelfArch,
  onOpen3dView,
  onToggleFullscreen,
  onClose,
}: VisualPanelHeaderProps) {
  return (
    <header className="dvie-panel-header">
      <div className="dvie-panel-header__brand">
        <Network size={16} className="dvie-panel-header__icon" aria-hidden="true" />
        <h2 className="dvie-panel-header__title">Visual Workspace</h2>
      </div>
      <div className="dvie-panel-header__actions">
        <div className="dvie-seg-group" role="group" aria-label="Visualization mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`dvie-seg-btn${dvieMode === m.id ? ' dvie-seg-btn--active' : ''}`}
              aria-pressed={dvieMode === m.id}
              onClick={() => onChangeMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="dvie-arch-btn"
          onClick={onLoadSelfArch}
          title="Inspect verified repository architecture"
        >
          <Layers size={13} aria-hidden="true" />
          <span>App Architecture</span>
        </button>
        {onOpen3dView ? (
          <button
            type="button"
            className={`dvie-arch-btn${is3dActive ? ' dvie-3d-btn' : ''}`}
            aria-pressed={is3dActive}
            onClick={onOpen3dView}
            title="Open interactive 3D runtime view"
          >
            <Box size={13} aria-hidden="true" />
            <span>3D View</span>
          </button>
        ) : null}
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen visual'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen visual'}
        >
          {isFullscreen ? (
            <Minimize2 size={14} aria-hidden="true" />
          ) : (
            <Maximize2 size={14} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onClose}
          aria-label="Close visual panel"
          title="Close visual panel"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
