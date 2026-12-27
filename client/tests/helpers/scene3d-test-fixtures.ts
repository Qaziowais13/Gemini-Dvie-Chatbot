import type { Scene3dPlan } from '@gemini-clone/shared';
import { vi } from 'vitest';
import type { Scene3dState } from '../../src/dvie-3d/hooks/scene3d-state-types';

const P0 = [0, 3, 0] as const;
const P1 = [-1, 0, 0] as const;
const P2 = [1, 0, 0] as const;

export const CIRCULATORY_3D_PLAN: Scene3dPlan = {
  title: 'Human Circulatory 3D Simulation',
  domain: 'biology',
  summary: 'Interactive blood flow between heart chambers and lungs.',
  nodes: [
    {
      id: 'heart-lv',
      label: 'Left Ventricle',
      category: 'chamber',
      primitive: 'sphere',
      position: P1,
      scale: [1, 1, 1],
      color: '#ef4444',
      layerId: 'layer-chambers',
      summary: 'Pumps oxygenated blood to systemic arteries.',
      details: 'Thick muscular wall generating high arterial pressure.',
    },
    {
      id: 'lungs',
      label: 'Pulmonary Capillaries',
      category: 'organ',
      primitive: 'capsule',
      position: P0,
      scale: [1.5, 1, 1],
      color: '#38bdf8',
      layerId: 'layer-lungs',
      summary: 'Exchanges CO2 for O2.',
    },
  ],
  flows: [
    {
      id: 'f-oxy',
      label: 'Oxygenated Blood',
      points: [P0, P1],
      particleColor: '#ef4444',
      speed: 1.2,
      toggleId: 'flow-oxy',
    },
    {
      id: 'f-deoxy',
      label: 'Deoxygenated Blood',
      points: [P2, P0],
      particleColor: '#3b82f6',
      speed: 1.0,
      toggleId: 'flow-deoxy',
    },
  ],
  toggles: [
    { id: 'flow-oxy', label: 'Oxygenated Flow', kind: 'flow', color: '#ef4444', defaultOn: true },
    { id: 'flow-deoxy', label: 'Deoxy Flow', kind: 'flow', color: '#3b82f6', defaultOn: true },
    { id: 'layer-chambers', label: 'Chambers', kind: 'layer', color: '#f97316', defaultOn: true },
  ],
};

export function makeMockScene3dState(overrides: Partial<Scene3dState> = {}): Scene3dState {
  const fn = () => vi.fn();
  return {
    scenesByMessageId: {},
    activeMessageId: null,
    activeScene: null,
    isGenerating: false,
    error: null,
    toggleState: {},
    isPlaying: true,
    flowSpeed: 1,
    showLabels: true,
    showWireframe: false,
    autoRotate: false,
    selectedNodeId: null,
    resetSignal: 0,
    generateForMessage: vi.fn(async () => undefined),
    clearForNewChat: fn(),
    handleToggle: fn(),
    setIsPlaying: fn(),
    setFlowSpeed: fn(),
    setShowLabels: fn(),
    setShowWireframe: fn(),
    setAutoRotate: fn(),
    setSelectedNodeId: fn(),
    triggerResetCamera: fn(),
    ...overrides,
  };
}
