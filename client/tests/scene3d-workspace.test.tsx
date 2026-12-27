import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Scene3dWorkspace } from '../src/dvie-3d/components/Scene3dWorkspace';
import { CIRCULATORY_3D_PLAN, makeMockScene3dState } from './helpers/scene3d-test-fixtures';

afterEach(cleanup);

describe('Scene3dWorkspace', () => {
  it('renders graceful WebGL fallback, dynamic toggles, and runtime controls', async () => {
    const state = makeMockScene3dState({
      scenesByMessageId: { 'msg-1': CIRCULATORY_3D_PLAN },
      activeMessageId: 'msg-1',
      activeScene: CIRCULATORY_3D_PLAN,
      toggleState: { 'flow-oxy': true, 'flow-deoxy': true, 'layer-chambers': true },
    });
    render(<Scene3dWorkspace scene3d={state} targetMessageId="msg-1" />);

    expect(screen.getByText('Human Circulatory 3D Simulation')).toBeInTheDocument();
    expect(screen.getByText('biology')).toBeInTheDocument();

    const oxyBtn = screen.getByRole('button', { name: 'Oxygenated Flow' });
    expect(oxyBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(oxyBtn);
    expect(state.handleToggle).toHaveBeenCalledWith('flow-oxy');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(state.setIsPlaying).toHaveBeenCalledWith(false);
    fireEvent.click(screen.getByRole('button', { name: '2x' }));
    expect(state.setFlowSpeed).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate 3D' }));
    expect(state.generateForMessage).toHaveBeenCalledWith('msg-1', true);

    await waitFor(
      () => {
        expect(screen.getByText(/WebGL 3D rendering is unavailable/i)).toBeInTheDocument();
      },
      { timeout: 8000 },
    );
  });

  it('renders selected node inspector card with details', () => {
    const state = makeMockScene3dState({
      scenesByMessageId: { 'msg-1': CIRCULATORY_3D_PLAN },
      activeMessageId: 'msg-1',
      activeScene: CIRCULATORY_3D_PLAN,
      selectedNodeId: 'heart-lv',
    });
    render(<Scene3dWorkspace scene3d={state} targetMessageId="msg-1" />);
    expect(
      screen.getByText('Thick muscular wall generating high arterial pressure.'),
    ).toBeInTheDocument();
  });
});
