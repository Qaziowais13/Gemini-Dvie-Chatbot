import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DvieAppWorkspace } from '../src/dvie/components/DvieAppWorkspace';
import { useDvieState } from '../src/dvie/hooks/use-dvie-state';
import { makeJsonRes, makeSamplePlan } from './helpers/dvie-test-fixtures';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function StaleHarness() {
  const dvie = useDvieState(null);
  return (
    <div>
      <button type="button" onClick={() => void dvie.loadSelfArchitecture()}>
        Load Self Arch
      </button>
      <button
        type="button"
        onClick={() => {
          dvie.handleVisualStatus({ messageId: 'm1', stage: 'analyzing', label: 'Analyzing...' });
          dvie.handleVisualStatus({
            messageId: 'm1',
            stage: 'skipped',
            label: 'Text response is sufficient.',
          });
        }}
      >
        Emit Skipped
      </button>
      <DvieAppWorkspace dvie={dvie} chatMain={<div>Chat</div>} composer={<div>Input</div>} />
    </div>
  );
}

describe('DVIE stale-panel guard (DEF-002)', () => {
  it('does not auto-open panel on analyzing->skipped and displays notice over stale App Architecture', async () => {
    const selfPlan = makeSamplePlan('Verified App Architecture', 'verified_self_arch');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(makeJsonRes({ visual: selfPlan }));

    render(<StaleHarness />);
    expect(screen.queryByLabelText('Dynamic Visual Intelligence Workspace')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Emit Skipped' }));
    expect(screen.queryByLabelText('Dynamic Visual Intelligence Workspace')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Load Self Arch' }));
    await waitFor(() => expect(screen.getByText('Verified App Architecture')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Emit Skipped' }));
    expect(
      screen.getByText(/Latest reply is text-only — switch to Explore or ask for a diagram/i),
    ).toBeInTheDocument();
  });
});
