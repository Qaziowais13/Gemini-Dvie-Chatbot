import type { VisualNode, VisualPlan } from '@gemini-clone/shared';

export interface GraphSelectionState {
  readonly selectedNode: VisualNode | null;
  readonly activeEdgeIds: ReadonlySet<string>;
  readonly adjacentNodeIds: ReadonlySet<string>;
  readonly incomingNodes: readonly VisualNode[];
  readonly outgoingNodes: readonly VisualNode[];
}

export function computeGraphSelection(
  plan: VisualPlan,
  selectedNodeId: string | null,
): GraphSelectionState {
  const byId = new Map<string, VisualNode>(plan.nodes.map((n) => [n.id, n]));
  const selectedNode = selectedNodeId ? (byId.get(selectedNodeId) ?? null) : null;
  const activeEdgeIds = new Set<string>();
  const adjacentNodeIds = new Set<string>();
  const incomingNodes: VisualNode[] = [];
  const outgoingNodes: VisualNode[] = [];

  if (!selectedNode) {
    return { selectedNode: null, activeEdgeIds, adjacentNodeIds, incomingNodes, outgoingNodes };
  }

  for (const edge of plan.edges) {
    if (edge.from === selectedNode.id) {
      activeEdgeIds.add(edge.id);
      const target = byId.get(edge.to);
      if (target && !adjacentNodeIds.has(target.id)) {
        adjacentNodeIds.add(target.id);
        outgoingNodes.push(target);
      }
    } else if (edge.to === selectedNode.id) {
      activeEdgeIds.add(edge.id);
      const source = byId.get(edge.from);
      if (source && !adjacentNodeIds.has(source.id)) {
        adjacentNodeIds.add(source.id);
        incomingNodes.push(source);
      }
    }
  }

  return { selectedNode, activeEdgeIds, adjacentNodeIds, incomingNodes, outgoingNodes };
}

export function buildNodeBreadcrumbs(
  plan: VisualPlan,
  selectedNodeId: string | null,
): readonly VisualNode[] {
  if (!selectedNodeId) return [];
  const byId = new Map<string, VisualNode>(plan.nodes.map((n) => [n.id, n]));
  const trail: VisualNode[] = [];
  const visited = new Set<string>();
  let cursor = byId.get(selectedNodeId);

  while (cursor && !visited.has(cursor.id)) {
    visited.add(cursor.id);
    trail.unshift(cursor);
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }
  return trail;
}
