import type { VisualNode } from '@gemini-clone/shared';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetIcon } from '../utils/asset-icon-map';

export interface NodeInspectorCardProps {
  readonly node: VisualNode;
  readonly incoming: readonly VisualNode[];
  readonly outgoing: readonly VisualNode[];
  readonly onSelectNode: (nodeId: string) => void;
  readonly onClose: () => void;
}

export function NodeInspectorCard({
  node,
  incoming,
  outgoing,
  onSelectNode,
  onClose,
}: NodeInspectorCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const Icon = resolveAssetIcon(node.assetKey);

  return (
    <section className="dvie-inspector" aria-label={`Node details for ${node.label}`}>
      <div className="dvie-inspector__header">
        <div className="dvie-inspector__title-row">
          <Icon size={16} className="dvie-inspector__icon" aria-hidden="true" />
          <h4 className="dvie-inspector__title">{node.label}</h4>
          <span className="dvie-level-badge">L{node.level}</span>
          <span className="dvie-cat-badge">{node.category}</span>
        </div>
        <button
          type="button"
          className="dvie-icon-btn"
          onClick={onClose}
          aria-label="Close inspector"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <p className="dvie-inspector__summary">{node.summary}</p>

      {node.details ? (
        <div className="dvie-inspector__details-wrap">
          <button
            type="button"
            className="dvie-link-btn"
            aria-expanded={showDetails}
            onClick={() => setShowDetails((v) => !v)}
          >
            {showDetails ? (
              <ChevronDown size={14} aria-hidden="true" />
            ) : (
              <ChevronRight size={14} aria-hidden="true" />
            )}
            <span>{showDetails ? 'Hide details' : 'Show details'}</span>
          </button>
          {showDetails ? <p className="dvie-inspector__details">{node.details}</p> : null}
        </div>
      ) : null}

      {incoming.length > 0 || outgoing.length > 0 ? (
        <div className="dvie-inspector__links">
          {incoming.length > 0 ? (
            <div className="dvie-neighbor-group">
              <span className="dvie-neighbor-label">Incoming:</span>
              {incoming.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="dvie-neighbor-chip"
                  onClick={() => onSelectNode(n.id)}
                >
                  {n.label}
                </button>
              ))}
            </div>
          ) : null}
          {outgoing.length > 0 ? (
            <div className="dvie-neighbor-group">
              <span className="dvie-neighbor-label">Outgoing:</span>
              {outgoing.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className="dvie-neighbor-chip"
                  onClick={() => onSelectNode(n.id)}
                >
                  {n.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
