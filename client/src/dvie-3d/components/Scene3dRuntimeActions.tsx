import { Box, Pause, Play, RefreshCw, RotateCcw, Sparkles, Tag } from 'lucide-react';

const SPEEDS = [0.5, 1, 2] as const;

export interface Scene3dRuntimeActionsProps {
  readonly isPlaying: boolean;
  readonly flowSpeed: number;
  readonly showLabels: boolean;
  readonly showWireframe: boolean;
  readonly autoRotate: boolean;
  readonly isGenerating: boolean;
  readonly onTogglePlay: () => void;
  readonly onChangeSpeed: (speed: number) => void;
  readonly onToggleLabels: () => void;
  readonly onToggleWireframe: () => void;
  readonly onToggleAutoRotate: () => void;
  readonly onResetCamera: () => void;
  readonly onRegenerate: () => void;
}

export function Scene3dRuntimeActions({
  isPlaying,
  flowSpeed,
  showLabels,
  showWireframe,
  autoRotate,
  isGenerating,
  onTogglePlay,
  onChangeSpeed,
  onToggleLabels,
  onToggleWireframe,
  onToggleAutoRotate,
  onResetCamera,
  onRegenerate,
}: Scene3dRuntimeActionsProps) {
  return (
    <div className="dvie-3d-actions" role="toolbar" aria-label="3D playback and view controls">
      <button type="button" className="dvie-3d-ctrl-btn" onClick={onTogglePlay}>
        {isPlaying ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
        <span>{isPlaying ? 'Pause' : 'Play'}</span>
      </button>
      <div className="dvie-seg-group" role="group" aria-label="Flow speed">
        {SPEEDS.map((spd) => (
          <button
            key={spd}
            type="button"
            className={`dvie-seg-btn${flowSpeed === spd ? ' dvie-seg-btn--active' : ''}`}
            aria-pressed={flowSpeed === spd}
            onClick={() => onChangeSpeed(spd)}
          >
            {spd}x
          </button>
        ))}
      </div>
      <button
        type="button"
        className={`dvie-3d-ctrl-btn${showLabels ? ' dvie-3d-ctrl-btn--on' : ''}`}
        aria-pressed={showLabels}
        onClick={onToggleLabels}
      >
        <Tag size={13} aria-hidden="true" />
        <span>Labels</span>
      </button>
      <button
        type="button"
        className={`dvie-3d-ctrl-btn${showWireframe ? ' dvie-3d-ctrl-btn--on' : ''}`}
        aria-pressed={showWireframe}
        onClick={onToggleWireframe}
      >
        <Box size={13} aria-hidden="true" />
        <span>Wireframe</span>
      </button>
      <button
        type="button"
        className={`dvie-3d-ctrl-btn${autoRotate ? ' dvie-3d-ctrl-btn--on' : ''}`}
        aria-pressed={autoRotate}
        onClick={onToggleAutoRotate}
      >
        <Sparkles size={13} aria-hidden="true" />
        <span>Auto-Rotate</span>
      </button>
      <button type="button" className="dvie-3d-ctrl-btn" onClick={onResetCamera}>
        <RotateCcw size={13} aria-hidden="true" />
        <span>Reset View</span>
      </button>
      <button
        type="button"
        className="dvie-3d-ctrl-btn"
        disabled={isGenerating}
        onClick={onRegenerate}
      >
        <RefreshCw size={13} aria-hidden="true" />
        <span>Regenerate 3D</span>
      </button>
    </div>
  );
}
