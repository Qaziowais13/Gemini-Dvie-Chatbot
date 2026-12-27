import type { Scene3dFlow, Scene3dNode, Scene3dPlan } from '@gemini-clone/shared';

export type ToggleStateMap = Readonly<Record<string, boolean>>;

export function getInitialToggleState(plan: Scene3dPlan): ToggleStateMap {
  const state: Record<string, boolean> = {};
  for (const toggle of plan.toggles) {
    state[toggle.id] = toggle.defaultOn;
  }
  return state;
}

export function toggleGroup(state: ToggleStateMap, id: string): ToggleStateMap {
  const current = state[id] ?? true;
  return { ...state, [id]: !current };
}

export function isNodeVisible(node: Scene3dNode, state: ToggleStateMap): boolean {
  if (node.layerId in state) {
    return Boolean(state[node.layerId]);
  }
  return true;
}

export function isFlowVisible(flow: Scene3dFlow, state: ToggleStateMap): boolean {
  if (flow.toggleId in state) {
    return Boolean(state[flow.toggleId]);
  }
  return true;
}

export function prefersReducedMotionNow(): boolean {
  if (typeof document !== 'undefined') {
    if (document.documentElement.getAttribute('data-motion') === 'reduced') {
      return true;
    }
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}
