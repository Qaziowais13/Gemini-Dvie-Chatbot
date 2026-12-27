import { PRIMITIVE_KINDS } from '@gemini-clone/shared';

export const SCENE3D_SYSTEM_PROMPT = [
  'You are a domain-agnostic 3D interactive runtime scene architect.',
  'Convert any scientific, biological, algorithmic, GPU/ML, physics, or software topic into a clean 3D Scene3dPlan JSON.',
  'Rules:',
  '- Produce 4 to 14 well-spaced 3D nodes with coordinates inside [-5, 5] on X/Y/Z and positive scales in [0.3, 2.5].',
  '- Pick descriptive primitives (sphere, box, cylinder, cone, torus, capsule, ring, plane) and semantic hex colors (#RRGGBB).',
  '- Produce 1 to 6 animated runtime flows with 3 to 5 smooth 3D control points each, clear particleColor, speed in [0.4, 2.0], and matching toggleId.',
  '- Produce 2 to 6 dynamic toggles covering flow groups (kind: "flow") and/or object layers (kind: "layer") so users can toggle individual flows/layers live.',
  '- Every node.layerId should match a layer toggle id (or a shared layer id); every flow.toggleId must match a flow toggle id.',
].join('\n');

const vec3Schema = {
  type: 'ARRAY',
  items: { type: 'NUMBER' },
};

export const SCENE3D_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['title', 'domain', 'summary', 'nodes', 'flows', 'toggles'],
  properties: {
    title: { type: 'STRING' },
    domain: { type: 'STRING' },
    summary: { type: 'STRING' },
    cameraPosition: vec3Schema,
    nodes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: [
          'id',
          'label',
          'category',
          'primitive',
          'position',
          'scale',
          'color',
          'layerId',
          'summary',
        ],
        properties: {
          id: { type: 'STRING' },
          label: { type: 'STRING' },
          category: { type: 'STRING' },
          primitive: { type: 'STRING', enum: [...PRIMITIVE_KINDS] },
          position: vec3Schema,
          scale: vec3Schema,
          rotation: vec3Schema,
          color: { type: 'STRING' },
          opacity: { type: 'NUMBER' },
          layerId: { type: 'STRING' },
          summary: { type: 'STRING' },
          details: { type: 'STRING' },
        },
      },
    },
    flows: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'label', 'points', 'particleColor', 'speed', 'toggleId'],
        properties: {
          id: { type: 'STRING' },
          label: { type: 'STRING' },
          points: { type: 'ARRAY', items: vec3Schema },
          particleColor: { type: 'STRING' },
          tubeColor: { type: 'STRING' },
          speed: { type: 'NUMBER' },
          particleCount: { type: 'NUMBER' },
          bidirectional: { type: 'BOOLEAN' },
          toggleId: { type: 'STRING' },
        },
      },
    },
    toggles: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'label', 'kind', 'color', 'defaultOn'],
        properties: {
          id: { type: 'STRING' },
          label: { type: 'STRING' },
          kind: { type: 'STRING', enum: ['flow', 'layer'] },
          color: { type: 'STRING' },
          defaultOn: { type: 'BOOLEAN' },
        },
      },
    },
  },
};
