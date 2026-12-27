import { describe, expect, it } from 'vitest';
import { parseAndValidateScene3d, validateScene3dPlan } from '../src/dvie-3d/scene3d-validator.js';

const P0 = [0, 0, 0];
const P1 = [25, 2, 0];

const mkNode = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  label: `Node ${id}`,
  category: 'c',
  primitive: 'box',
  position: P0,
  scale: [1, 1, 1],
  color: '#ffffff',
  layerId: 'l1',
  summary: 's',
  ...extra,
});

const mkFlow = (id: string, points: unknown[], toggleId: string, speed = 1) => ({
  id,
  label: `Flow ${id}`,
  points,
  particleColor: '#EF4444',
  speed,
  toggleId,
});

const mkPlan = (extra: Record<string, unknown>) => ({
  title: 'Test Scene',
  domain: 'General',
  summary: 'Summary.',
  nodes: [mkNode('n1')],
  flows: [],
  toggles: [],
  ...extra,
});

describe('scene3d-validator & normalizer', () => {
  it('normalizes circulatory drift and auto-registers missing flow/layer toggles', () => {
    const plan = validateScene3dPlan(
      mkPlan({
        title: '  Circulatory Flow  ',
        domain: 'Biology',
        nodes: [
          mkNode('n1', {
            primitive: 'UNKNOWN',
            position: [99, -99, 1],
            scale: [0.01, 50, 1],
            color: 'bad-hex',
            layerId: 'layer_heart',
          }),
        ],
        flows: [mkFlow('f1', [P0, P1], 'flow_oxy', 9)],
      }),
    );
    expect(plan.nodes[0]?.primitive).toBe('sphere');
    expect(plan.nodes[0]?.position).toEqual([20, -20, 1]);
    expect(plan.nodes[0]?.scale).toEqual([0.1, 8, 1]);
    expect(plan.nodes[0]?.color).toBe('#6366f1');
    expect(plan.flows[0]?.speed).toBe(4);
    expect(plan.toggles.map((t) => t.id)).toEqual(['flow_oxy', 'layer_heart']);
  });

  it('accepts valid GEMM tiled matrix multiplication scene plans', () => {
    const gemm = validateScene3dPlan(
      mkPlan({
        title: 'Tiled GEMM Systolic Array',
        domain: 'AI Compute',
        nodes: [mkNode('mat_a', { layerId: 'mem' }), mkNode('mat_b', { layerId: 'mem' })],
        flows: [mkFlow('tile_a', [P0, [1, 0, 0]], 'tog_a', 1.2)],
        toggles: [{ id: 'tog_a', label: 'A', kind: 'flow', color: '#38bdf8', defaultOn: true }],
      }),
    );
    expect(gemm.nodes).toHaveLength(2);
    expect(gemm.flows).toHaveLength(1);
  });

  it('rejects bad JSON, 0 nodes, >28 nodes, duplicate IDs, and <2 flow points', () => {
    expect(() => parseAndValidateScene3d('{bad')).toThrow();
    expect(() => validateScene3dPlan(mkPlan({ nodes: [] }))).toThrow();
    const tooMany = Array.from({ length: 29 }, (_, i) => mkNode(`n_${i}`));
    expect(() => validateScene3dPlan(mkPlan({ nodes: tooMany }))).toThrow();
    expect(() => validateScene3dPlan(mkPlan({ nodes: [mkNode('a'), mkNode('a')] }))).toThrow(
      /Duplicate 3D node/,
    );
    expect(() => validateScene3dPlan(mkPlan({ flows: [mkFlow('f1', [P0], 't1')] }))).toThrow();
  });
});
