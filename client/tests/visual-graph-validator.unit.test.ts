import type { VisualPlan } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import { validateVisualGraph } from '../src/dvie/utils/visual-graph-validator';

function build25NodeSelfArchPlan(): VisualPlan {
  const nodes = Array.from({ length: 25 }, (_, i) => ({
    id: `n${i + 1}`,
    label: `Node ${i + 1}`,
    level: (i === 0 ? 1 : i < 4 ? 2 : i < 21 ? 3 : 4) as 1 | 2 | 3 | 4,
    category: 'subsystem',
    summary: `Verified node ${i + 1}`,
    parentId: i === 0 ? undefined : 'n1',
    assetKey: 'folder',
  }));
  return {
    kind: 'architecture',
    title: 'Verified 25-Node Repo',
    summary: 'Self-architecture test fixture',
    sourceType: 'verified_self_arch',
    nodes,
    edges: [{ id: 'e1', from: 'n1', to: 'n2', label: 'contains' }],
    levels: [
      { level: 1, title: 'Overview', description: 'Root', nodeIds: ['n1'] },
      { level: 2, title: 'Workspaces', description: 'Spaces', nodeIds: ['n2', 'n3', 'n4'] },
    ],
    assets: [],
  };
}

describe('validateVisualGraph', () => {
  it('accepts valid 25-node verified self-architecture plans', () => {
    const result = validateVisualGraph(build25NodeSelfArchPlan());
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.plan.nodes).toHaveLength(25);
    }
  });

  it('rejects empty nodes, duplicate IDs, and dangling edges', () => {
    const empty = { ...build25NodeSelfArchPlan(), nodes: [], edges: [], levels: [] };
    expect(validateVisualGraph(empty).valid).toBe(false);

    const base = build25NodeSelfArchPlan();
    const dupNode = { ...base, nodes: [...base.nodes, base.nodes[0]!] };
    const dupRes = validateVisualGraph(dupNode);
    expect(dupRes.valid).toBe(false);
    if (!dupRes.valid) expect(dupRes.reason).toMatch(/Duplicate node id/);

    const dangling = { ...base, edges: [{ id: 'e-bad', from: 'n1', to: 'missing-id' }] };
    const dangRes = validateVisualGraph(dangling);
    expect(dangRes.valid).toBe(false);
    if (!dangRes.valid) expect(dangRes.reason).toMatch(/Dangling edge/);
  });
});
