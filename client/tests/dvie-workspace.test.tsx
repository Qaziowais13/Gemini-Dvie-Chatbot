import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DvieAppWorkspace } from '../src/dvie/components/DvieAppWorkspace';
import { useDvieState } from '../src/dvie/hooks/use-dvie-state';
import { makeJsonRes, makeSamplePlan } from './helpers/dvie-test-fixtures';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

function WorkspaceHarness() {
  const dvie = useDvieState(null);
  const [opened, setOpened] = useState(false);
  if (!opened) {
    setOpened(true);
    dvie.setPanelOpen(true);
  }
  return (
    <DvieAppWorkspace
      dvie={dvie}
      chatMain={<div>Chat Content</div>}
      composer={<div>Composer Box</div>}
    />
  );
}

describe('DVIE VisualWorkspacePanel & DvieWorkspaceHost', () => {
  it('renders idle state, loads App Architecture via API, switches tabs, mode, and fullscreen', async () => {
    const selfPlan = makeSamplePlan('Verified App Architecture', 'verified_self_arch');
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(makeJsonRes({ visual: selfPlan }));

    render(<WorkspaceHarness />);
    expect(screen.getByText('No active visualization yet')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Explore' }));
    expect(window.localStorage.getItem('gemini-clone-dvie-mode')).toBe('explore');

    fireEvent.click(screen.getByRole('button', { name: 'App Architecture' }));
    await waitFor(() => expect(screen.getByText('Verified App Architecture')).toBeInTheDocument());
    expect(fetchSpy).toHaveBeenCalledWith('/api/v1/dvie/self-architecture', expect.any(Object));
    expect(screen.getByText('Verified Repo Architecture')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Hierarchy' }));
    expect(screen.getByLabelText('Architecture hierarchy explorer')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Assets/i }));
    expect(screen.getByText('Web UI')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Fullscreen visual' }));
    expect(screen.getByLabelText('Fullscreen visual workspace')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Exit fullscreen' }));
    expect(screen.getByLabelText('Visual workspace pane')).toBeInTheDocument();
  });

  it('shows non-blocking unavailable notice when self-architecture fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'));

    render(<WorkspaceHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'App Architecture' }));
    await waitFor(() =>
      expect(screen.getByText(/Unable to load verified app architecture/i)).toBeInTheDocument(),
    );
    expect(screen.getByText('Chat Content')).toBeInTheDocument();
  });
});
