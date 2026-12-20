import { describe, expect, it } from 'vitest';
import {
  DVIE_MODES,
  SSE_EVENT_NAMES,
  VISUAL_KINDS,
  VISUAL_SOURCE_TYPES,
  type SavedMessageVisual,
  type SseVisualPlanEvent,
  type SseVisualStatusEvent,
  type VisualPlan,
} from '../src/index.js';

describe('@gemini-clone/shared DVIE contracts', () => {
  it('exposes DVIE SSE events alongside all existing v1.0.0 SSE events', () => {
    expect(SSE_EVENT_NAMES).toContain('meta');
    expect(SSE_EVENT_NAMES).toContain('thinking');
    expect(SSE_EVENT_NAMES).toContain('delta');
    expect(SSE_EVENT_NAMES).toContain('title');
    expect(SSE_EVENT_NAMES).toContain('done');
    expect(SSE_EVENT_NAMES).toContain('error');
    expect(SSE_EVENT_NAMES).toContain('visual_status');
    expect(SSE_EVENT_NAMES).toContain('visual_plan');
  });

  it('defines canonical DVIE modes, visual kinds, and source types', () => {
    expect(DVIE_MODES).toEqual(['auto', 'explore', 'off']);
    expect(VISUAL_KINDS).toHaveLength(10);
    expect(VISUAL_SOURCE_TYPES).toEqual(['ai_generated', 'verified_self_arch', 'rule_fallback']);
  });

  it('supports typed VisualPlan, SavedMessageVisual, and DVIE SSE payloads', () => {
    const plan: VisualPlan = {
      kind: 'architecture',
      title: 'Verified System Map',
      summary: 'Layered architecture overview',
      sourceType: 'verified_self_arch',
      nodes: [
        {
          id: 'n-1',
          label: 'Client SPA',
          level: 1,
          category: 'workspace',
          summary: 'React frontend',
          assetKey: 'monitor',
        },
      ],
      edges: [],
      levels: [{ level: 1, title: 'Overview', description: 'Top-level system', nodeIds: ['n-1'] }],
      assets: [
        {
          id: 'a-1',
          label: 'Client Icon',
          iconKey: 'monitor',
          caption: 'Browser SPA',
          relatedNodeId: 'n-1',
        },
      ],
    };

    const statusEvent: SseVisualStatusEvent = {
      messageId: '00000000-0000-4000-8000-000000000010',
      stage: 'planning',
      label: 'Designing visual structure...',
    };
    const planEvent: SseVisualPlanEvent = {
      messageId: statusEvent.messageId,
      visual: plan,
    };
    const saved: SavedMessageVisual = {
      messageId: statusEvent.messageId,
      plan,
      createdAt: '2026-12-20T00:00:00.000Z',
    };

    expect(statusEvent.stage).toBe('planning');
    expect(planEvent.visual.sourceType).toBe('verified_self_arch');
    expect(saved.plan.nodes).toHaveLength(1);
  });
});
