import { VISUAL_KINDS } from '@gemini-clone/shared';
import { ALLOWED_ASSET_KEYS } from './asset-resolver.js';

export const VISUAL_PLANNER_SYSTEM_PROMPT = [
  'You are the Dynamic Visual Intelligence Engine (DVIE) structured planner.',
  'Return strictly valid JSON matching the schema.',
  'Rules:',
  '- Set sourceType to "ai_generated" (general conceptual explanation; never claim repo inspection).',
  '- Choose adaptive hierarchy depth: 1-2 levels for simple topics, 2-3 for workflows/pipelines, 3-5 for complex architectures.',
  '- Use 3 to 14 concise nodes (max 24) with short unique IDs (n1, n2...) and edges (e1, e2...).',
  '- Every edge.from, edge.to, node.parentId, level.nodeIds entry, and asset.relatedNodeId MUST match an existing node.id.',
  '- Pick assetKey and iconKey strictly from the allowed enum list.',
].join('\n');

const strProp = (description: string) => ({ type: 'STRING', description });
const enumProp = (values: readonly string[]) => ({ type: 'STRING', enum: [...values] });

export const VISUAL_PLAN_RESPONSE_SCHEMA: Record<string, unknown> = {
  type: 'OBJECT',
  required: ['kind', 'title', 'summary', 'sourceType', 'nodes', 'edges', 'levels', 'assets'],
  properties: {
    kind: enumProp(VISUAL_KINDS),
    title: strProp('Short visual title (<=80 chars)'),
    summary: strProp('1-2 sentence overview (<=240 chars)'),
    sourceType: enumProp(['ai_generated']),
    nodes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'label', 'level', 'category', 'summary', 'assetKey'],
        properties: {
          id: strProp('Unique node id like n1'),
          label: strProp('Concise node label'),
          level: { type: 'INTEGER', description: 'Hierarchy depth 1..5' },
          category: strProp('Short category name'),
          summary: strProp('Short 1-line explanation'),
          details: strProp('Optional technical note'),
          parentId: strProp('Optional parent node id'),
          assetKey: enumProp(ALLOWED_ASSET_KEYS),
        },
      },
    },
    edges: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'from', 'to'],
        properties: {
          id: strProp('Unique edge id like e1'),
          from: strProp('Source node id'),
          to: strProp('Target node id'),
          label: strProp('Short edge label'),
          kind: strProp('Edge relationship type'),
        },
      },
    },
    levels: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['level', 'title', 'description', 'nodeIds'],
        properties: {
          level: { type: 'INTEGER' },
          title: strProp('Level heading'),
          description: strProp('What this depth explains'),
          nodeIds: { type: 'ARRAY', items: { type: 'STRING' } },
        },
      },
    },
    assets: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['id', 'label', 'iconKey', 'caption'],
        properties: {
          id: strProp('Unique asset id like a1'),
          label: strProp('Short asset title'),
          iconKey: enumProp(ALLOWED_ASSET_KEYS),
          caption: strProp('Concise visual caption'),
          relatedNodeId: strProp('Matching node id'),
        },
      },
    },
  },
};
