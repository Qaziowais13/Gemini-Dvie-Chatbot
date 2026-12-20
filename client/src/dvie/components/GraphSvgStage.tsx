import type { PointerEvent, WheelEvent } from 'react';
import type { DagLayoutResult } from '../utils/dag-types';
import type { GraphSelectionState } from '../utils/graph-selection';
import { GraphEdgeLayer } from './GraphEdgeLayer';
import { GraphNodeCard } from './GraphNodeCard';

export interface GraphSvgStageProps {
  readonly title: string;
  readonly viewBoxAttr: string;
  readonly layout: DagLayoutResult;
  readonly activeId: string | null;
  readonly selection: GraphSelectionState;
  readonly onSelectNode: (nodeId: string | null) => void;
  readonly onPointerDown: (e: PointerEvent<SVGSVGElement>) => void;
  readonly onPointerMove: (e: PointerEvent<SVGSVGElement>) => void;
  readonly onPointerUp: () => void;
  readonly onWheel: (e: WheelEvent<SVGSVGElement>) => void;
}

export function GraphSvgStage({
  title,
  viewBoxAttr,
  layout,
  activeId,
  selection,
  onSelectNode,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onWheel,
}: GraphSvgStageProps) {
  return (
    <div className="dvie-canvas-wrap">
      <svg
        className="dvie-svg"
        viewBox={viewBoxAttr}
        role="img"
        aria-label={`Interactive visual graph: ${title}`}
        onClick={() => onSelectNode(null)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
        <GraphEdgeLayer
          edges={layout.edges}
          selectedNodeId={activeId}
          activeEdgeIds={selection.activeEdgeIds}
        />
        {layout.nodes.map((item) => {
          const isAdj = selection.adjacentNodeIds.has(item.node.id);
          return (
            <GraphNodeCard
              key={item.node.id}
              item={item}
              isSelected={activeId === item.node.id}
              isAdjacent={isAdj}
              isDimmed={activeId !== null && activeId !== item.node.id && !isAdj}
              onSelect={(id) => onSelectNode(id === activeId ? null : id)}
            />
          );
        })}
      </svg>
    </div>
  );
}
