import { describe, expect, it } from 'vitest';
import {
  parseAndValidateVisualPlan,
  validateVisualPlan,
} from '../src/dvie/visual-plan-validator.js';

function makeValidPlan() {
  return {
    kind: 'pipeline' as const,
    title: 'HTTP Request Pipeline',
    summary: 'Browser request through Express middleware to SQLite.',
    sourceType: 'ai_generated' as const,
    nodes: [
      {
        id: 'n1',
        label: 'Client',
        level: 1 as const,
        category: 'ui',
        summary: 'Browser SPA',
        assetKey: 'monitor',
      },
      {
        id: 'n2',
        label: 'API',
        level: 2 as const,
        category: 'server',
        summary: 'Express router',
        parentId: 'n1',
        assetKey: 'server',
      },
    ],
    edges: [{ id: 'e1', from: 'n1', to: 'n2', label: 'POST SSE', kind: 'flow' }],
    levels: [
      { level: 1 as const, title: 'Overview', description: 'Top layer', nodeIds: ['n1'] },
      { level: 2 as const, title: 'Detail', description: 'API layer', nodeIds: ['n2'] },
    ],
    assets: [
      { id: 'a1', label: 'API', iconKey: 'server', caption: 'Express', relatedNodeId: 'n2' },
    ],
  };
}

describe('visual-plan-validator', () => {
  it('accepts a valid VisualPlan and rejects malformed JSON', () => {
    const valid = makeValidPlan();
    expect(validateVisualPlan(valid).title).toBe('HTTP Request Pipeline');
    expect(parseAndValidateVisualPlan(JSON.stringify(valid)).nodes).toHaveLength(2);
    expect(() => parseAndValidateVisualPlan('{not-valid-json')).toThrow();
  });

  it('rejects duplicate IDs, dangling edges, bad level refs, bad assetKey, and >24 nodes', () => {
    const dupNode = makeValidPlan();
    dupNode.nodes.push({ ...dupNode.nodes[0]! });
    expect(() => validateVisualPlan(dupNode)).toThrow(/Duplicate node id/);

    const danglingEdge = makeValidPlan();
    danglingEdge.edges.push({ id: 'e2', from: 'n1', to: 'n999', label: 'Bad', kind: 'flow' });
    expect(() => validateVisualPlan(danglingEdge)).toThrow(/Dangling edge/);

    const badLevel = makeValidPlan();
    badLevel.levels[0] = { level: 1, title: 'Bad', description: 'Bad ref', nodeIds: ['missing'] };
    expect(() => validateVisualPlan(badLevel)).toThrow(/Unknown level nodeId/);

    const badAsset = makeValidPlan();
    badAsset.nodes[0] = { ...badAsset.nodes[0]!, assetKey: 'https://evil.test/x.svg' };
    expect(() => validateVisualPlan(badAsset)).toThrow(/Unsupported visual asset key/);

    const tooMany = makeValidPlan();
    tooMany.nodes = Array.from({ length: 25 }, (_, i) => ({
      id: `n${i + 1}`,
      label: `Node ${i + 1}`,
      level: 1 as const,
      category: 'step',
      summary: 'Summary',
      assetKey: 'box',
    }));
    expect(tooMany.nodes).toHaveLength(25);
    expect(() => validateVisualPlan(tooMany)).toThrow();
  });

  it('normalizes empty parentId, null relatedNodeId, and over-length summary before Zod validation', () => {
    const drifted = {
      ...makeValidPlan(),
      summary: 'A'.repeat(360),
      nodes: [
        { ...makeValidPlan().nodes[0]!, parentId: '', summary: 'B'.repeat(280) },
        { ...makeValidPlan().nodes[1]!, parentId: 'n1' },
      ],
      assets: [{ ...makeValidPlan().assets[0]!, relatedNodeId: null }],
    };
    const normalized = parseAndValidateVisualPlan(JSON.stringify(drifted));
    expect(normalized.summary.length).toBeLessThanOrEqual(320);
    expect(normalized.nodes[0]?.parentId).toBeUndefined();
    expect(normalized.nodes[0]?.summary.length).toBeLessThanOrEqual(240);
    expect(normalized.assets[0]?.relatedNodeId).toBeUndefined();
  });
});
