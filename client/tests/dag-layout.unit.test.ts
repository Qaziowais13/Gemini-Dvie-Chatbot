import type { VisualPlan } from '@gemini-clone/shared';
import { describe, expect, it } from 'vitest';
import { computeDagLayout } from '../src/dvie/utils/dag-layout';

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

describe('computeDagLayout', () => {
  it('produces deterministic coordinates and terminates safely on cyclic graphs', () => {
    const cyclic: VisualPlan = {
      kind: 'lifecycle',
      title: 'Cyclic States',
      summary: 'Cycle test',
      sourceType: 'ai_generated',
      nodes: [
        { id: 'a', label: 'A', level: 1, category: 'state', summary: 'State A' },
        { id: 'b', label: 'B', level: 1, category: 'state', summary: 'State B' },
        { id: 'c', label: 'C', level: 1, category: 'state', summary: 'State C' },
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b' },
        { id: 'e2', from: 'b', to: 'c' },
        { id: 'e3', from: 'c', to: 'a' },
      ],
      levels: [{ level: 1, title: 'States', description: 'Cycle', nodeIds: ['a', 'b', 'c'] }],
      assets: [],
    };

    const run1 = computeDagLayout(cyclic);
    const run2 = computeDagLayout(cyclic);
    expect(run1.nodes).toEqual(run2.nodes);
    expect(run1.edges).toHaveLength(3);
    expect(run1.viewBox.width).toBeGreaterThan(0);
    expect(run1.viewBox.height).toBeGreaterThan(0);
  });

  it('produces non-overlapping coordinates and valid viewBox for a 25-node graph', () => {
    const nodes = Array.from({ length: 25 }, (_, i) => ({
      id: `n${i + 1}`,
      label: `Node ${i + 1}`,
      level: (i === 0 ? 1 : i < 4 ? 2 : i < 21 ? 3 : 4) as 1 | 2 | 3 | 4,
      category: 'module',
      summary: `Module ${i + 1}`,
    }));
    const plan: VisualPlan = {
      kind: 'architecture',
      title: '25-Node System',
      summary: 'Large repo layout test',
      sourceType: 'verified_self_arch',
      nodes,
      edges: nodes.slice(1).map((n, idx) => ({ id: `e${idx + 1}`, from: 'n1', to: n.id })),
      levels: [{ level: 1, title: 'Root', description: 'Root', nodeIds: ['n1'] }],
      assets: [],
    };

    const layout = computeDagLayout(plan);
    expect(layout.nodes).toHaveLength(25);
    expect(layout.viewBox.width).toBeGreaterThanOrEqual(420);
    expect(layout.viewBox.height).toBeGreaterThanOrEqual(220);

    for (let i = 0; i < layout.nodes.length; i += 1) {
      for (let j = i + 1; j < layout.nodes.length; j += 1) {
        expect(boxesOverlap(layout.nodes[i]!, layout.nodes[j]!)).toBe(false);
      }
    }
  });
});
