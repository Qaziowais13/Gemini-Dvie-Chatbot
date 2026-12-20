import type { VisualPlan } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AssetCardsStrip } from '../src/dvie/components/AssetCardsStrip';
import { InteractiveGraphCanvas } from '../src/dvie/components/InteractiveGraphCanvas';

afterEach(cleanup);

const SAMPLE_PLAN: VisualPlan = {
  kind: 'architecture',
  title: 'Express + SQLite Architecture',
  summary: 'Request pipeline',
  sourceType: 'verified_self_arch',
  nodes: [
    {
      id: 'n1',
      label: 'Client SPA',
      level: 1,
      category: 'ui',
      summary: 'React app',
      details: 'Vite SPA',
      assetKey: 'monitor',
    },
    {
      id: 'n2',
      label: 'Express API',
      level: 2,
      category: 'server',
      summary: 'REST + SSE',
      parentId: 'n1',
      assetKey: 'server',
    },
    {
      id: 'n3',
      label: 'SQLite DB',
      level: 3,
      category: 'db',
      summary: 'WAL store',
      parentId: 'n2',
      assetKey: 'database',
    },
  ],
  edges: [
    { id: 'e1', from: 'n1', to: 'n2', label: 'POST SSE' },
    { id: 'e2', from: 'n2', to: 'n3', label: 'SQL' },
  ],
  levels: [
    { level: 1, title: 'Client', description: 'SPA', nodeIds: ['n1'] },
    { level: 2, title: 'Server', description: 'API', nodeIds: ['n2'] },
    { level: 3, title: 'Data', description: 'DB', nodeIds: ['n3'] },
  ],
  assets: [
    { id: 'a1', label: 'API Card', iconKey: 'server', caption: 'Express', relatedNodeId: 'n2' },
  ],
};

describe('InteractiveGraphCanvas & AssetCardsStrip', () => {
  it('selects nodes, highlights edges, opens inspector, handles zoom/reset and Escape', () => {
    const { container } = render(
      <>
        <InteractiveGraphCanvas plan={SAMPLE_PLAN} />
        <AssetCardsStrip assets={SAMPLE_PLAN.assets} selectedNodeId="n2" />
      </>,
    );

    expect(screen.getByText('Verified Repo Architecture')).toBeTruthy();
    expect(screen.getByText('API Card')).toBeTruthy();

    const apiNode = container.querySelector('[data-node-id="n2"]')!;
    fireEvent.click(apiNode);

    expect(apiNode.getAttribute('data-selected')).toBe('true');
    expect(container.querySelector('[data-edge-id="e1"]')?.getAttribute('data-active')).toBe(
      'true',
    );
    expect(container.querySelector('[data-edge-id="e2"]')?.getAttribute('data-active')).toBe(
      'true',
    );
    expect(screen.getByRole('region', { name: /Node details for Express API/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByLabelText('Zoom percentage').textContent).not.toBe('100%');

    fireEvent.click(screen.getByRole('button', { name: 'Reset view' }));
    expect(screen.getByLabelText('Zoom percentage').textContent).toBe('100%');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: /Node details for Express API/i })).toBeNull();
  });
});
