import type { VisualPlan } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HierarchyExplorer } from '../src/dvie/components/HierarchyExplorer';

afterEach(cleanup);

const TREE_PLAN: VisualPlan = {
  kind: 'architecture',
  title: 'Adaptive L1-L3 Hierarchy',
  summary: '3-level hierarchy',
  sourceType: 'ai_generated',
  nodes: [
    {
      id: 'n1',
      label: 'System Root',
      level: 1,
      category: 'system',
      summary: 'Top overview',
      assetKey: 'layers',
    },
    {
      id: 'n2',
      label: 'API Layer',
      level: 2,
      category: 'server',
      summary: 'Express controllers',
      parentId: 'n1',
      assetKey: 'server',
    },
    {
      id: 'n3',
      label: 'SQLite Repo',
      level: 3,
      category: 'db',
      summary: 'Parameterized queries',
      parentId: 'n2',
      assetKey: 'database',
    },
  ],
  edges: [
    { id: 'e1', from: 'n1', to: 'n2' },
    { id: 'e2', from: 'n2', to: 'n3' },
  ],
  levels: [
    { level: 1, title: 'System Overview', description: 'L1', nodeIds: ['n1'] },
    { level: 2, title: 'Services', description: 'L2', nodeIds: ['n2'] },
    { level: 3, title: 'Persistence', description: 'L3', nodeIds: ['n3'] },
  ],
  assets: [],
};

describe('HierarchyExplorer', () => {
  it('renders adaptive levels, toggles overview/detail and collapse/expand, and emits selection', () => {
    const onSelect = vi.fn();
    render(<HierarchyExplorer plan={TREE_PLAN} selectedNodeId="n3" onSelectNode={onSelect} />);

    expect(screen.getByText('L1')).toBeTruthy();
    expect(screen.getByText('L2')).toBeTruthy();
    expect(screen.getByText('L3')).toBeTruthy();
    expect(screen.queryByText('L4')).toBeNull();
    expect(screen.queryByText('Express controllers')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Detail' }));
    expect(screen.getByText('Express controllers')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.queryByText('Express controllers')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByText('Express controllers')).toBeTruthy();

    const crumbs = screen.getByLabelText('Selected node path');
    fireEvent.click(within(crumbs).getByRole('button', { name: 'API Layer' }));
    expect(onSelect).toHaveBeenCalledWith('n2');

    fireEvent.click(screen.getByRole('button', { name: /API Layer Express controllers/i }));
    expect(onSelect).toHaveBeenCalledTimes(2);
  });
});
