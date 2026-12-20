import type { VisualPlan } from '@gemini-clone/shared';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useGraphViewport } from '../hooks/use-graph-viewport';
import { computeDagLayout } from '../utils/dag-layout';
import { computeGraphSelection } from '../utils/graph-selection';
import { validateVisualGraph } from '../utils/visual-graph-validator';
import { GraphSvgStage } from './GraphSvgStage';
import { GraphToolbar } from './GraphToolbar';
import { NodeInspectorCard } from './NodeInspectorCard';

const FALLBACK_VIEWBOX = { x: 0, y: 0, width: 420, height: 220 } as const;

export interface InteractiveGraphCanvasProps {
  readonly plan: VisualPlan;
  readonly selectedNodeId?: string | null;
  readonly onSelectNode?: (nodeId: string | null) => void;
}

export function InteractiveGraphCanvas({
  plan,
  selectedNodeId,
  onSelectNode,
}: InteractiveGraphCanvasProps) {
  const [localId, setLocalId] = useState<string | null>(null);
  const activeId = selectedNodeId !== undefined ? selectedNodeId : localId;
  const selectNode = useCallback(
    (id: string | null) => {
      if (selectedNodeId === undefined) setLocalId(id);
      onSelectNode?.(id);
    },
    [selectedNodeId, onSelectNode],
  );

  const validation = useMemo(() => validateVisualGraph(plan), [plan]);
  const layout = useMemo(
    () => (validation.valid ? computeDagLayout(validation.plan) : null),
    [validation],
  );
  const viewport = useGraphViewport(layout?.viewBox ?? FALLBACK_VIEWBOX);
  const sel = useMemo(
    () => (validation.valid ? computeGraphSelection(validation.plan, activeId) : null),
    [validation, activeId],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeId !== null) selectNode(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeId, selectNode]);

  if (!validation.valid || !layout || !sel) {
    return (
      <div className="dvie-invalid" role="status">
        Unable to render visual graph: {validation.valid ? 'Layout error.' : validation.reason}
      </div>
    );
  }

  return (
    <div className="dvie-graph-shell">
      <GraphToolbar
        title={plan.title}
        sourceType={plan.sourceType}
        zoomPercent={viewport.zoomPercent}
        onZoomIn={viewport.zoomIn}
        onZoomOut={viewport.zoomOut}
        onFit={viewport.fitToView}
        onReset={viewport.reset}
      />
      <GraphSvgStage
        title={plan.title}
        viewBoxAttr={viewport.viewBoxAttr}
        layout={layout}
        activeId={activeId}
        selection={sel}
        onSelectNode={selectNode}
        onPointerDown={viewport.onPointerDown}
        onPointerMove={viewport.onPointerMove}
        onPointerUp={viewport.onPointerUp}
        onWheel={viewport.onWheel}
      />
      {sel.selectedNode ? (
        <NodeInspectorCard
          node={sel.selectedNode}
          incoming={sel.incomingNodes}
          outgoing={sel.outgoingNodes}
          onSelectNode={selectNode}
          onClose={() => selectNode(null)}
        />
      ) : null}
    </div>
  );
}
