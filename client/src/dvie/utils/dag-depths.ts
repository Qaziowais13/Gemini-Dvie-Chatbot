import type { VisualNode, VisualPlan } from '@gemini-clone/shared';

export function computeSafeDepths(plan: VisualPlan): Map<string, number> {
  const depth = new Map<string, number>();
  const outgoing = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of plan.nodes) {
    depth.set(node.id, Math.max(1, Math.min(5, node.level)));
    outgoing.set(node.id, []);
    inDegree.set(node.id, 0);
  }
  for (const edge of plan.edges) {
    if (edge.from === edge.to) continue;
    outgoing.get(edge.from)?.push(edge.to);
    inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }
  if (queue.length === 0 && plan.nodes[0]) queue.push(plan.nodes[0].id);

  const visited = new Set<string>();
  const hasExplicitLevels = new Set(plan.nodes.map((n) => n.level)).size > 1;
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const curDepth = depth.get(id) ?? 1;
    for (const next of outgoing.get(id) ?? []) {
      if (!visited.has(next)) {
        if (!hasExplicitLevels) {
          depth.set(next, Math.max(depth.get(next) ?? 1, curDepth + 1));
        }
        queue.push(next);
      }
    }
  }
  return depth;
}

export function groupNodesIntoRows(
  nodes: readonly VisualNode[],
  depths: Map<string, number>,
  maxPerRow: number,
): VisualNode[][] {
  const byLayer = new Map<number, VisualNode[]>();
  for (const node of nodes) {
    const d = depths.get(node.id) ?? 1;
    const bucket = byLayer.get(d) ?? [];
    bucket.push(node);
    byLayer.set(d, bucket);
  }
  const rows: VisualNode[][] = [];
  for (const layerKey of [...byLayer.keys()].sort((a, b) => a - b)) {
    const bucket = byLayer.get(layerKey) ?? [];
    for (let i = 0; i < bucket.length; i += maxPerRow) {
      rows.push(bucket.slice(i, i + maxPerRow));
    }
  }
  return rows;
}
