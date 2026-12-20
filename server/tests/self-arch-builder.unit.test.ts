import { describe, expect, it } from 'vitest';
import { buildVerifiedSelfArchitecture } from '../src/dvie/self-arch-builder.js';

describe('buildVerifiedSelfArchitecture', () => {
  it('scans real workspace directories without fabricating nonexistent modules', () => {
    const plan = buildVerifiedSelfArchitecture();

    expect(plan.kind).toBe('architecture');
    expect(plan.sourceType).toBe('verified_self_arch');
    expect(plan.levels.map((l) => l.level)).toEqual([1, 2, 3, 4]);

    const nodeIds = new Set(plan.nodes.map((n) => n.id));
    expect(nodeIds.size).toBe(plan.nodes.length);

    const edgeIds = new Set(plan.edges.map((e) => e.id));
    expect(edgeIds.size).toBe(plan.edges.length);

    for (const edge of plan.edges) {
      expect(nodeIds.has(edge.from)).toBe(true);
      expect(nodeIds.has(edge.to)).toBe(true);
    }

    const labels = plan.nodes.map((n) => n.label);
    expect(labels).toContain('server/src/ai');
    expect(labels).toContain('server/src/services');
    expect(labels).toContain('server/src/repositories');
    expect(labels).toContain('server/src/dvie');
    expect(labels).toContain('client/src/components');
    expect(labels).toContain('client/src/hooks');

    expect(labels).not.toContain('server/src/graphql');
    expect(labels).not.toContain('server/src/kafka');
    expect(labels).not.toContain('client/src/redux');
  });

  it('attaches valid hierarchy level node references and offline curated assets', () => {
    const plan = buildVerifiedSelfArchitecture();
    const nodeIds = new Set(plan.nodes.map((n) => n.id));

    for (const level of plan.levels) {
      expect(level.nodeIds.length).toBeGreaterThan(0);
      for (const id of level.nodeIds) {
        expect(nodeIds.has(id)).toBe(true);
      }
    }

    expect(plan.assets.length).toBeGreaterThanOrEqual(3);
    for (const asset of plan.assets) {
      expect(asset.iconKey.length).toBeGreaterThan(0);
      if (asset.relatedNodeId) {
        expect(nodeIds.has(asset.relatedNodeId)).toBe(true);
      }
    }
  });
});
