import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DvieTopBarActions } from '../src/dvie/components/DvieTopBarActions';
import {
  DEFAULT_INTERFACE_PREFS,
  INTERFACE_PREFS_STORAGE_KEY,
} from '../src/dvie/utils/interface-prefs';
import { applyInterfacePrefs } from '../src/dvie/utils/interface-prefs-store';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  applyInterfacePrefs(DEFAULT_INTERFACE_PREFS);
});

describe('CustomizeInterfaceModal flow', () => {
  it('supports live preview, Cancel revert, Apply persistence, Reduced Motion, and Reset', () => {
    render(
      <DvieTopBarActions
        assistantState="idle"
        visualStageLabel=""
        panelOpen={false}
        onTogglePanel={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Customize Interface' }));
    expect(screen.getByRole('dialog', { name: 'Customize Interface' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apply' })).toHaveClass('btn-primary');

    fireEvent.click(screen.getByRole('button', { name: 'Aurora Violet' }));
    fireEvent.click(screen.getByRole('button', { name: 'Aurora' }));
    expect(document.documentElement.getAttribute('data-accent')).toBe('aurora-violet');
    expect(document.documentElement.getAttribute('data-bg-style')).toBe('aurora');
    expect(screen.getByRole('button', { name: 'Apply' })).toHaveClass('btn-primary');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.documentElement.getAttribute('data-accent')).toBe('gemini-blue');
    expect(document.documentElement.getAttribute('data-bg-style')).toBe('none');
    expect(window.localStorage.getItem(INTERFACE_PREFS_STORAGE_KEY)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Customize Interface' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cyber Cyan' }));
    fireEvent.click(screen.getByRole('button', { name: 'Grid' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reduced' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.documentElement.getAttribute('data-accent')).toBe('cyber-cyan');
    expect(document.documentElement.getAttribute('data-bg-style')).toBe('grid');
    expect(document.documentElement.getAttribute('data-motion')).toBe('reduced');

    const stored = JSON.parse(window.localStorage.getItem(INTERFACE_PREFS_STORAGE_KEY) ?? '{}');
    expect(stored).toMatchObject({ accent: 'cyber-cyan', bgStyle: 'grid', motion: 'reduced' });

    fireEvent.click(screen.getByRole('button', { name: 'Customize Interface' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset to Default' }));
    expect(document.documentElement.getAttribute('data-accent')).toBe('gemini-blue');
    expect(document.documentElement.getAttribute('data-bg-style')).toBe('none');
    expect(document.documentElement.getAttribute('data-motion')).toBe('full');
  });
});
