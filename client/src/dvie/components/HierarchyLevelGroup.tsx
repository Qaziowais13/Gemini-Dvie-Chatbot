import type { HierarchyLevel, VisualNode } from '@gemini-clone/shared';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { resolveAssetIcon } from '../utils/asset-icon-map';

export interface HierarchyLevelGroupProps {
  readonly level: HierarchyLevel;
  readonly isOpen: boolean;
  readonly detailMode: boolean;
  readonly selectedNodeId: string | null;
  readonly nodeMap: ReadonlyMap<string, VisualNode>;
  readonly onToggle: (level: number) => void;
  readonly onSelectNode: (nodeId: string) => void;
}

export function HierarchyLevelGroup({
  level,
  isOpen,
  detailMode,
  selectedNodeId,
  nodeMap,
  onToggle,
  onSelectNode,
}: HierarchyLevelGroupProps) {
  return (
    <div className="dvie-level-group">
      <button
        type="button"
        className="dvie-level-header"
        aria-expanded={isOpen}
        onClick={() => onToggle(level.level)}
      >
        {isOpen ? (
          <ChevronDown size={14} aria-hidden="true" />
        ) : (
          <ChevronRight size={14} aria-hidden="true" />
        )}
        <span className="dvie-level-badge">L{level.level}</span>
        <span className="dvie-level-title">{level.title}</span>
        <span className="dvie-level-count">{level.nodeIds.length}</span>
      </button>
      {isOpen ? (
        <ul className="dvie-node-list">
          {level.nodeIds.map((nid) => {
            const node = nodeMap.get(nid);
            if (!node) return null;
            const Icon = resolveAssetIcon(node.assetKey);
            const active = selectedNodeId === node.id;
            return (
              <li key={node.id}>
                <button
                  type="button"
                  className={`dvie-tree-item${active ? ' dvie-tree-item--active' : ''}`}
                  onClick={() => onSelectNode(node.id)}
                >
                  <Icon size={14} className="dvie-tree-icon" aria-hidden="true" />
                  <span className="dvie-tree-body">
                    <span className="dvie-tree-label">{node.label}</span>
                    {detailMode ? <span className="dvie-tree-summary">{node.summary}</span> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
