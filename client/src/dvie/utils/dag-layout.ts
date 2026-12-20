import type { VisualPlan } from '@gemini-clone/shared';
import { computeSafeDepths, groupNodesIntoRows } from './dag-depths';
import type { DagLayoutResult, LayoutEdge, LayoutNode } from './dag-types';

const NODE_W = 196;
const NODE_H = 74;
const COL_GAP = 36;
const ROW_GAP = 64;
const SUB_ROW_GAP = 26;
const PAD = 36;
const MAX_PER_ROW = 5;

export function computeDagLayout(plan: VisualPlan): DagLayoutResult {
  const depths = computeSafeDepths(plan);
  const rows = groupNodesIntoRows(plan.nodes, depths, MAX_PER_ROW);
  const maxCols = Math.max(1, ...rows.map((r) => r.length));
  const contentW = maxCols * NODE_W + (maxCols - 1) * COL_GAP;

  const layoutNodes: LayoutNode[] = [];
  const nodeMap = new Map<string, LayoutNode>();
  let cursorY = PAD;

  rows.forEach((row, idx) => {
    const rowW = row.length * NODE_W + (row.length - 1) * COL_GAP;
    const startX = PAD + (contentW - rowW) / 2;
    row.forEach((node, colIdx) => {
      const placed: LayoutNode = {
        node,
        x: Math.round(startX + colIdx * (NODE_W + COL_GAP)),
        y: Math.round(cursorY),
        width: NODE_W,
        height: NODE_H,
      };
      layoutNodes.push(placed);
      nodeMap.set(node.id, placed);
    });
    const nextRow = rows[idx + 1];
    const sameLayer = nextRow?.[0] && row[0] && depths.get(nextRow[0].id) === depths.get(row[0].id);
    cursorY += NODE_H + (sameLayer ? SUB_ROW_GAP : ROW_GAP);
  });

  const layoutEdges: LayoutEdge[] = [];
  for (const edge of plan.edges) {
    const src = nodeMap.get(edge.from);
    const dst = nodeMap.get(edge.to);
    if (!src || !dst) continue;
    const sx = src.x + src.width / 2;
    const sy = src.y + src.height;
    const tx = dst.x + dst.width / 2;
    const ty = dst.y;
    const dy = Math.max(36, Math.abs(ty - sy) * 0.5);
    const path = `M ${sx} ${sy} C ${sx} ${sy + dy}, ${tx} ${ty - dy}, ${tx} ${ty}`;
    layoutEdges.push({ edge, path, labelX: (sx + tx) / 2, labelY: (sy + ty) / 2 });
  }

  const totalH = Math.max(220, cursorY - ROW_GAP + PAD);
  const totalW = Math.max(420, contentW + PAD * 2);
  return {
    nodes: layoutNodes,
    edges: layoutEdges,
    nodeMap,
    viewBox: { x: 0, y: 0, width: totalW, height: totalH },
  };
}
