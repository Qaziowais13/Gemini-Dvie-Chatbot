import type { Scene3dNode } from '@gemini-clone/shared';
import { X } from 'lucide-react';

export interface Scene3dNodeCardProps {
  readonly node: Scene3dNode;
  readonly onClose: () => void;
}

export function Scene3dNodeCard({ node, onClose }: Scene3dNodeCardProps) {
  return (
    <aside className="dvie-3d-node-card" aria-label={`3D node details: ${node.label}`}>
      <div className="dvie-3d-node-card__head">
        <div className="dvie-3d-node-card__title-row">
          <span
            className="dvie-3d-node-card__swatch"
            style={{ backgroundColor: node.color }}
            aria-hidden="true"
          />
          <strong className="dvie-3d-node-card__title">{node.label}</strong>
          <span className="dvie-3d-node-card__badge">{node.category}</span>
        </div>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onClose}
          aria-label="Close node details"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
      <p className="dvie-3d-node-card__summary">{node.summary}</p>
      {node.details ? <p className="dvie-3d-node-card__details">{node.details}</p> : null}
    </aside>
  );
}
