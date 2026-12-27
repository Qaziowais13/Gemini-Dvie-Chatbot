import { afterEach, describe, expect, it } from 'vitest';
import {
  getInitialToggleState,
  isFlowVisible,
  isNodeVisible,
  prefersReducedMotionNow,
  toggleGroup,
} from '../src/dvie-3d/utils/scene3d-visibility';
import { CIRCULATORY_3D_PLAN } from './helpers/scene3d-test-fixtures';

describe('scene3d-visibility', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-motion');
  });

  it('initializes toggles from defaultOn and isolates individual flow toggles', () => {
    const initial = getInitialToggleState(CIRCULATORY_3D_PLAN);
    expect(initial).toEqual({ 'flow-oxy': true, 'flow-deoxy': true, 'layer-chambers': true });

    const next = toggleGroup(initial, 'flow-oxy');
    expect(isFlowVisible(CIRCULATORY_3D_PLAN.flows[0]!, next)).toBe(false);
    expect(isFlowVisible(CIRCULATORY_3D_PLAN.flows[1]!, next)).toBe(true);
  });

  it('hides only matching layer nodes when a layer toggle is turned off', () => {
    const hidden = toggleGroup(getInitialToggleState(CIRCULATORY_3D_PLAN), 'layer-chambers');
    expect(isNodeVisible(CIRCULATORY_3D_PLAN.nodes[0]!, hidden)).toBe(false);
    expect(isNodeVisible(CIRCULATORY_3D_PLAN.nodes[1]!, hidden)).toBe(true);
  });

  it('detects reduced motion from data-motion attribute', () => {
    document.documentElement.setAttribute('data-motion', 'reduced');
    expect(prefersReducedMotionNow()).toBe(true);
  });
});
