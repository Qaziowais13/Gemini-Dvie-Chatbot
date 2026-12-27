import { PRIMITIVE_KINDS, type Scene3dPlan } from '../src/index.js';
import { describe, expect, it } from 'vitest';

describe('shared DVIE 3D contracts', () => {
  it('exposes all 8 supported 3D primitives and validates plan shape', () => {
    expect(PRIMITIVE_KINDS).toEqual([
      'sphere',
      'box',
      'cylinder',
      'cone',
      'torus',
      'capsule',
      'ring',
      'plane',
    ]);

    const sample: Scene3dPlan = {
      title: 'Human Circulatory System',
      domain: 'Biology',
      summary: 'Interactive 3D blood flow pathway.',
      nodes: [
        {
          id: 'heart_lv',
          label: 'Left Ventricle',
          category: 'chamber',
          primitive: 'sphere',
          position: [0, 0, 0],
          scale: [1, 1.2, 1],
          color: '#ef4444',
          layerId: 'layer_heart',
          summary: 'Pumps oxygenated blood into systemic arteries.',
        },
      ],
      flows: [
        {
          id: 'flow_ox',
          label: 'Oxygenated Blood',
          points: [
            [0, 0, 0],
            [2, 1, 0],
          ],
          particleColor: '#ef4444',
          speed: 1.2,
          toggleId: 'toggle_ox',
        },
      ],
      toggles: [
        {
          id: 'toggle_ox',
          label: 'Oxygenated Flow',
          kind: 'flow',
          color: '#ef4444',
          defaultOn: true,
        },
        {
          id: 'layer_heart',
          label: 'Heart Chambers',
          kind: 'layer',
          color: '#ec4899',
          defaultOn: true,
        },
      ],
    };

    expect(sample.nodes).toHaveLength(1);
    expect(sample.flows[0]?.toggleId).toBe('toggle_ox');
  });
});
