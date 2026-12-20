import type { LayoutEdge } from '../utils/dag-types';

export interface GraphEdgeLayerProps {
  readonly edges: readonly LayoutEdge[];
  readonly selectedNodeId: string | null;
  readonly activeEdgeIds: ReadonlySet<string>;
}

export function GraphEdgeLayer({ edges, selectedNodeId, activeEdgeIds }: GraphEdgeLayerProps) {
  return (
    <g className="dvie-edges" aria-hidden="true">
      <defs>
        <marker
          id="dvie-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="dvie-arrow-fill" />
        </marker>
        <marker
          id="dvie-arrow-active"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className="dvie-arrow-fill--active" />
        </marker>
      </defs>

      {edges.map(({ edge, path, labelX, labelY }) => {
        const isActive = activeEdgeIds.has(edge.id);
        const isDimmed = selectedNodeId !== null && !isActive;
        const cls = `dvie-edge${isActive ? ' dvie-edge--active' : ''}${isDimmed ? ' dvie-edge--dim' : ''}`;
        return (
          <g key={edge.id} data-edge-id={edge.id} data-active={isActive ? 'true' : 'false'}>
            <path
              d={path}
              className={cls}
              markerEnd={isActive ? 'url(#dvie-arrow-active)' : 'url(#dvie-arrow)'}
            />
            {edge.label ? (
              <text x={labelX} y={labelY - 4} textAnchor="middle" className="dvie-edge-label">
                {edge.label.slice(0, 22)}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
