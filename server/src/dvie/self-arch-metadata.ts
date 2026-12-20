import type {
  VisualAssetRef,
  VisualEdge,
  VisualHierarchyLevel,
  VisualNode,
} from '@gemini-clone/shared';

export const WORKSPACE_META = {
  shared: { label: 'Shared Contracts', assetKey: 'package', role: 'Zero-dep DTOs & SSE types' },
  server: { label: 'Express API Server', assetKey: 'server', role: 'REST, SSE, SQLite & Gemini' },
  client: { label: 'React + Vite SPA', assetKey: 'monitor', role: 'Browser UI & stream client' },
} as const;

export const SELF_ARCH_LEVELS: readonly {
  readonly level: VisualHierarchyLevel;
  readonly title: string;
  readonly description: string;
}[] = [
  { level: 1, title: 'System Overview', description: 'Top-level layered modular monolith.' },
  { level: 2, title: 'npm Workspaces', description: 'Verified TypeScript workspaces on disk.' },
  { level: 3, title: 'Source Subsystems', description: 'Actual directories scanned inside src/.' },
  { level: 4, title: 'Runtime Data Flow', description: 'Verified HTTP/SSE, SQLite & Gemini path.' },
];

const flowNode = (
  id: string,
  label: string,
  parentId: string,
  assetKey: string,
  summary: string,
): VisualNode => ({ id, label, level: 4, category: 'runtime', summary, parentId, assetKey });

export const RUNTIME_FLOW_NODES: readonly VisualNode[] = [
  flowNode('flow-spa', 'Browser SPA', 'ws-client', 'monitor', 'React REST JSON & POST SSE client.'),
  flowNode('flow-api', 'Express /api/v1', 'ws-server', 'server', 'Helmet, CORS, Zod & SSE routes.'),
  flowNode('flow-sqlite', 'node:sqlite WAL', 'ws-server', 'database', 'Parameterized SQLite DB.'),
  flowNode(
    'flow-gemini',
    'Gemini API v1beta',
    'ws-server',
    'sparkles',
    'Server-only @google/genai.',
  ),
];

export const RUNTIME_FLOW_EDGES: readonly VisualEdge[] = [
  { id: 'edge-flow-spa-api', from: 'flow-spa', to: 'flow-api', label: 'REST + SSE', kind: 'flow' },
  { id: 'edge-flow-api-db', from: 'flow-api', to: 'flow-sqlite', label: 'SQL WAL', kind: 'flow' },
  { id: 'edge-flow-api-ai', from: 'flow-api', to: 'flow-gemini', label: 'API Key', kind: 'flow' },
];

const assetRef = (
  id: string,
  label: string,
  iconKey: string,
  caption: string,
  relatedNodeId: string,
): VisualAssetRef => ({ id, label, iconKey, caption, relatedNodeId });

export const SELF_ARCH_ASSETS: readonly VisualAssetRef[] = [
  assetRef('asset-spa', 'Client SPA', 'monitor', 'React + Vite frontend', 'ws-client'),
  assetRef('asset-api', 'Express Server', 'server', 'Layered TypeScript API', 'ws-server'),
  assetRef('asset-db', 'SQLite WAL', 'database', 'Built-in node:sqlite store', 'flow-sqlite'),
  assetRef('asset-ai', 'Gemini Flash', 'sparkles', 'Verified Free-Tier models', 'flow-gemini'),
];
