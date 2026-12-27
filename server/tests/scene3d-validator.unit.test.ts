import { describe, expect, it } from 'vitest';
import { parseAndValidateScene3d, validateScene3dPlan } from '../src/dvie-3d/scene3d-validator.js';

const BASE_NODE = {
  id: 'dup',
  label: 'Node',
  category: 'c',
  primitive: 'box',
  position: [0, 0, 0],
  scale: [1, 1, 1],
  color: '#ffffff',
  layerId: 'l1',
  summary: 's',
};

describe('scene3d-validator & normalizer', () => {
  it('normalizes minor LLM drift (coords, bad hex, unknown primitive, short flow)', () => {
    const plan = validateScene3dPlan({
      title: '  Circulatory Flow  ',
      domain: 'Biology',
      summary: 'Heart & lungs.',
      nodes: [
        {
          ...BASE_NODE,
          id: 'n1',
          primitive: 'UNKNOWN_SHAPE',
          position: [99, -99, 1],
          scale: [0.01, 50, 1],
          color: 'not-a-hex',
        },
      ],
      flows: [
        {
          id: 'f1',
          label: 'Red Flow',
          points: [
            [0, 0, 0],
            [12, 2, 0],
          ],
          particleColor: '#EF4444',
          speed: 9,
          toggleId: 't1',
        },
        { id: 'f_bad', label: 'Short', points: [[0, 0, 0]], particleColor: '#3b82f6', speed: 1 },
      ],
      toggles: [{ id: 't1', label: 'Oxygenated', kind: 'flow', color: '#ef4444', defaultOn: true }],
    });

    expect(plan.nodes[0]?.primitive).toBe('sphere');
    expect(plan.nodes[0]?.position).toEqual([8, -8, 1]);
    expect(plan.nodes[0]?.scale).toEqual([0.15, 4, 1]);
    expect(plan.nodes[0]?.color).toBe('#60a5fa');
    expect(plan.flows).toHaveLength(1);
    expect(plan.flows[0]?.speed).toBe(4);
  });

  it('rejects malformed JSON, empty node lists, and duplicate node IDs', () => {
    expect(() => parseAndValidateScene3d('{bad')).toThrow();
    expect(() =>
      validateScene3dPlan({ title: 'Empty', domain: 'X', summary: 'Y', nodes: [], flows: [] }),
    ).toThrow();
    expect(() =>
      validateScene3dPlan({
        title: 'Dup',
        domain: 'X',
        summary: 'Y',
        nodes: [BASE_NODE, { ...BASE_NODE, label: 'Second' }],
        flows: [],
        toggles: [],
      }),
    ).toThrow(/Duplicate 3D node/);
  });
});
