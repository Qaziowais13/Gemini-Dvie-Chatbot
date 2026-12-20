import type { KeyboardEvent } from 'react';
import { resolveAssetIcon } from '../utils/asset-icon-map';
import type { LayoutNode } from '../utils/dag-types';

export interface GraphNodeCardProps {
  readonly item: LayoutNode;
  readonly isSelected: boolean;
  readonly isAdjacent: boolean;
  readonly isDimmed: boolean;
  readonly onSelect: (nodeId: string) => void;
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function GraphNodeCard({
  item,
  isSelected,
  isAdjacent,
  isDimmed,
  onSelect,
}: GraphNodeCardProps) {
  const { node, x, y, width, height } = item;
  const Icon = resolveAssetIcon(node.assetKey);

  const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(node.id);
    }
  };

  const cls = [
    'dvie-node',
    isSelected ? 'dvie-node--selected' : '',
    isAdjacent ? 'dvie-node--adjacent' : '',
    isDimmed ? 'dvie-node--dim' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <g
      className={cls}
      transform={`translate(${x}, ${y})`}
      role="button"
      tabIndex={0}
      data-dvie-node="true"
      data-node-id={node.id}
      data-selected={isSelected ? 'true' : 'false'}
      data-adjacent={isAdjacent ? 'true' : 'false'}
      aria-pressed={isSelected}
      aria-label={`${node.label}, level ${node.level}, ${node.category}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
      onKeyDown={handleKeyDown}
    >
      <rect className="dvie-node__rect" width={width} height={height} rx={12} ry={12} />
      <g transform="translate(12, 14)" className="dvie-node__icon" aria-hidden="true">
        <Icon size={16} />
      </g>
      <text x={34} y={26} className="dvie-node__title">
        {truncate(node.label, 21)}
      </text>
      <text x={12} y={48} className="dvie-node__summary">
        {truncate(node.summary, 28)}
      </text>
      <text x={width - 12} y={22} textAnchor="end" className="dvie-node__level">
        L{node.level}
      </text>
      <text x={12} y={64} className="dvie-node__cat">
        {truncate(node.category, 20)}
      </text>
    </g>
  );
}
