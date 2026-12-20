import type { VisualNode } from '@gemini-clone/shared';
import { ChevronRight } from 'lucide-react';

export interface HierarchyControlsProps {
  readonly detailMode: boolean;
  readonly breadcrumbs: readonly VisualNode[];
  readonly onSetDetailMode: (detail: boolean) => void;
  readonly onExpandAll: () => void;
  readonly onCollapseAll: () => void;
  readonly onSelectNode: (nodeId: string) => void;
}

export function HierarchyControls({
  detailMode,
  breadcrumbs,
  onSetDetailMode,
  onExpandAll,
  onCollapseAll,
  onSelectNode,
}: HierarchyControlsProps) {
  return (
    <>
      <div className="dvie-hierarchy__bar">
        <div className="dvie-seg-group" role="group" aria-label="Detail density">
          <button
            type="button"
            className={`dvie-seg-btn${!detailMode ? ' dvie-seg-btn--active' : ''}`}
            onClick={() => onSetDetailMode(false)}
          >
            Overview
          </button>
          <button
            type="button"
            className={`dvie-seg-btn${detailMode ? ' dvie-seg-btn--active' : ''}`}
            onClick={() => onSetDetailMode(true)}
          >
            Detail
          </button>
        </div>
        <div className="dvie-hierarchy__actions">
          <button type="button" className="dvie-link-btn" onClick={onExpandAll}>
            Expand all
          </button>
          <button type="button" className="dvie-link-btn" onClick={onCollapseAll}>
            Collapse all
          </button>
        </div>
      </div>
      {breadcrumbs.length > 0 ? (
        <nav className="dvie-breadcrumbs" aria-label="Selected node path">
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.id} className="dvie-crumb">
              {idx > 0 ? <ChevronRight size={12} aria-hidden="true" /> : null}
              <button
                type="button"
                className="dvie-crumb-btn"
                onClick={() => onSelectNode(crumb.id)}
              >
                {crumb.label}
              </button>
            </span>
          ))}
        </nav>
      ) : null}
    </>
  );
}
