import type { VisualSourceType } from '@gemini-clone/shared';
import { Maximize2, RotateCcw, Shield, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';

export interface GraphToolbarProps {
  readonly title: string;
  readonly sourceType: VisualSourceType;
  readonly zoomPercent: number;
  readonly onZoomIn: () => void;
  readonly onZoomOut: () => void;
  readonly onFit: () => void;
  readonly onReset: () => void;
}

export function GraphToolbar({
  title,
  sourceType,
  zoomPercent,
  onZoomIn,
  onZoomOut,
  onFit,
  onReset,
}: GraphToolbarProps) {
  const isVerified = sourceType === 'verified_self_arch';
  return (
    <div className="dvie-toolbar">
      <div className="dvie-toolbar__meta">
        <span
          className={`dvie-source-badge${isVerified ? ' dvie-source-badge--verified' : ''}`}
          title={isVerified ? 'Scanned directly from repository files' : 'AI-generated visual'}
        >
          {isVerified ? (
            <Shield size={13} aria-hidden="true" />
          ) : (
            <Sparkles size={13} aria-hidden="true" />
          )}
          <span>{isVerified ? 'Verified Repo Architecture' : 'Conceptual AI Visual'}</span>
        </span>
        <span className="dvie-toolbar__title" title={title}>
          {title}
        </span>
      </div>
      <div className="dvie-toolbar__controls" role="toolbar" aria-label="Graph viewport controls">
        <span className="dvie-zoom-pill" aria-label="Zoom percentage">
          {zoomPercent}%
        </span>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onZoomOut}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOut size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onZoomIn}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIn size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onFit}
          aria-label="Fit to view"
          title="Fit to view"
        >
          <Maximize2 size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onReset}
          aria-label="Reset view"
          title="Reset view"
        >
          <RotateCcw size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
