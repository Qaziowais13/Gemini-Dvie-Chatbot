import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VisualWorkspacePanel } from '../src/dvie/components/VisualWorkspacePanel';
import { makeMockScene3dState } from './helpers/scene3d-test-fixtures';

afterEach(cleanup);

describe('VisualWorkspacePanel 3D View integration', () => {
  it('renders 3D View beside App Architecture, opens 3D tab, and generates 3D scene', () => {
    const scene3d = makeMockScene3dState();
    const onLoadSelfArch = vi.fn();

    render(
      <VisualWorkspacePanel
        activeVisual={null}
        selectedNodeId={null}
        visualStage="idle"
        visualStageLabel=""
        dvieMode="auto"
        isFullscreen={false}
        scene3d={scene3d}
        target3dMessageId="msg-42"
        onChangeMode={vi.fn()}
        onLoadSelfArch={onLoadSelfArch}
        onSelectNode={vi.fn()}
        onToggleFullscreen={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    const archBtn = screen.getByRole('button', { name: 'App Architecture' });
    const view3dBtn = screen.getByRole('button', { name: '3D View' });
    expect(archBtn).toBeInTheDocument();
    expect(view3dBtn).toBeInTheDocument();

    fireEvent.click(view3dBtn);

    const tab3d = screen.getByRole('tab', { name: '3D' });
    expect(tab3d).toHaveAttribute('aria-selected', 'true');
    expect(scene3d.generateForMessage).toHaveBeenCalledWith('msg-42');

    fireEvent.click(archBtn);
    expect(onLoadSelfArch).toHaveBeenCalledTimes(1);
  });
});
