import type { VisualPlan } from '@gemini-clone/shared';
import { z } from 'zod';

function issue(ctx: z.RefinementCtx, message: string): void {
  ctx.addIssue({ code: z.ZodIssueCode.custom, message });
}

export function checkVisualPlanIntegrity(plan: VisualPlan, ctx: z.RefinementCtx): void {
  const nodeIds = new Set<string>();
  for (const node of plan.nodes) {
    if (nodeIds.has(node.id)) issue(ctx, `Duplicate node id: ${node.id}`);
    nodeIds.add(node.id);
  }

  for (const node of plan.nodes) {
    if (node.parentId && !nodeIds.has(node.parentId)) {
      issue(ctx, `Unknown parentId: ${node.parentId}`);
    }
  }

  const edgeIds = new Set<string>();
  for (const edge of plan.edges) {
    if (edgeIds.has(edge.id)) issue(ctx, `Duplicate edge id: ${edge.id}`);
    edgeIds.add(edge.id);
    if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
      issue(ctx, `Dangling edge: ${edge.id}`);
    }
  }

  const seenLevels = new Set<number>();
  for (const lvl of plan.levels) {
    if (seenLevels.has(lvl.level)) issue(ctx, `Duplicate hierarchy level: ${lvl.level}`);
    seenLevels.add(lvl.level);
    for (const nid of lvl.nodeIds) {
      if (!nodeIds.has(nid)) issue(ctx, `Unknown level nodeId: ${nid}`);
    }
  }

  for (const asset of plan.assets) {
    if (asset.relatedNodeId && !nodeIds.has(asset.relatedNodeId)) {
      issue(ctx, `Unknown asset relatedNodeId: ${asset.relatedNodeId}`);
    }
  }
}
