import type { VisualPlan } from '@gemini-clone/shared';

export const MAX_CLIENT_NODES = 40;
export const MAX_CLIENT_EDGES = 80;

export type VisualValidationResult =
  | { readonly valid: true; readonly plan: VisualPlan }
  | { readonly valid: false; readonly reason: string };

export function validateVisualGraph(plan: VisualPlan | null | undefined): VisualValidationResult {
  if (!plan || typeof plan !== 'object') {
    return { valid: false, reason: 'Visual plan is missing.' };
  }
  if (!Array.isArray(plan.nodes) || plan.nodes.length === 0) {
    return { valid: false, reason: 'Visual plan contains no nodes.' };
  }
  if (plan.nodes.length > MAX_CLIENT_NODES) {
    return { valid: false, reason: `Visual plan exceeds ${MAX_CLIENT_NODES} node limit.` };
  }
  if (!Array.isArray(plan.edges) || plan.edges.length > MAX_CLIENT_EDGES) {
    return { valid: false, reason: `Visual plan exceeds ${MAX_CLIENT_EDGES} edge limit.` };
  }

  const nodeIds = new Set<string>();
  for (const node of plan.nodes) {
    if (!node.id || !node.id.trim()) {
      return { valid: false, reason: 'Visual node has an empty id.' };
    }
    if (nodeIds.has(node.id)) {
      return { valid: false, reason: `Duplicate node id: ${node.id}` };
    }
    nodeIds.add(node.id);
  }

  for (const node of plan.nodes) {
    if (node.parentId && !nodeIds.has(node.parentId)) {
      return { valid: false, reason: `Unknown parentId: ${node.parentId}` };
    }
  }

  const edgeIds = new Set<string>();
  for (const edge of plan.edges) {
    if (!edge.id || edgeIds.has(edge.id)) {
      return { valid: false, reason: `Duplicate or empty edge id: ${edge.id}` };
    }
    edgeIds.add(edge.id);
    if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
      return { valid: false, reason: `Dangling edge reference on ${edge.id}` };
    }
  }

  for (const level of plan.levels ?? []) {
    for (const id of level.nodeIds) {
      if (!nodeIds.has(id)) {
        return { valid: false, reason: `Unknown level nodeId: ${id}` };
      }
    }
  }

  return { valid: true, plan };
}
