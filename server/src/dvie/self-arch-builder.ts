import type { HierarchyLevel, VisualEdge, VisualNode, VisualPlan } from '@gemini-clone/shared';
import { resolveRepoRoot, scanWorkspaceSource, type WorkspaceScan } from './repo-scanner.js';
import {
  RUNTIME_FLOW_EDGES,
  RUNTIME_FLOW_NODES,
  SELF_ARCH_ASSETS,
  SELF_ARCH_LEVELS,
  WORKSPACE_META,
} from './self-arch-metadata.js';

function subsystemAsset(dirName: string): string {
  if (dirName === 'db' || dirName === 'repositories') return 'database';
  if (dirName === 'ai' || dirName === 'dvie') return 'sparkles';
  return 'folder';
}

function appendWorkspaceGraph(scan: WorkspaceScan, nodes: VisualNode[], edges: VisualEdge[]): void {
  const wsId = `ws-${scan.workspace}`;
  const meta = WORKSPACE_META[scan.workspace];
  nodes.push({
    id: wsId,
    label: meta.label,
    level: 2,
    category: 'workspace',
    summary: `${meta.role} (${scan.totalFiles} source files).`,
    details: `${scan.workspace}/src: ${scan.subdirs.length} subdirs, ${scan.rootFiles} root files.`,
    parentId: 'sys-root',
    assetKey: meta.assetKey,
  });
  edges.push({ id: `edge-root-${scan.workspace}`, from: 'sys-root', to: wsId, kind: 'contains' });

  if (scan.subdirs.length === 0 && scan.rootFiles > 0) {
    const modId = `sub-${scan.workspace}-contracts`;
    nodes.push({
      id: modId,
      label: `${scan.workspace}/src contracts`,
      level: 3,
      category: 'subsystem',
      summary: `${scan.rootFiles} verified TypeScript contract modules.`,
      parentId: wsId,
      assetKey: 'file-code',
    });
    edges.push({ id: `edge-${wsId}-contracts`, from: wsId, to: modId, kind: 'contains' });
    return;
  }

  for (const dir of scan.subdirs) {
    const subId = `sub-${scan.workspace}-${dir.name}`;
    nodes.push({
      id: subId,
      label: `${scan.workspace}/src/${dir.name}`,
      level: 3,
      category: 'subsystem',
      summary: `${dir.fileCount} verified source file(s) in ${scan.workspace}/src/${dir.name}.`,
      parentId: wsId,
      assetKey: subsystemAsset(dir.name),
    });
    edges.push({ id: `edge-${wsId}-${dir.name}`, from: wsId, to: subId, kind: 'contains' });
  }
}

export function buildVerifiedSelfArchitecture(repoRoot?: string): VisualPlan {
  const root = resolveRepoRoot(repoRoot);
  const scans = (['shared', 'server', 'client'] as const).map((ws) =>
    scanWorkspaceSource(root, ws),
  );
  const totalFiles = scans.reduce((sum, s) => sum + s.totalFiles, 0);

  const nodes: VisualNode[] = [
    {
      id: 'sys-root',
      label: 'Gemini Clone Architecture',
      level: 1,
      category: 'system',
      summary: `Verified Full-Stack TS monolith across 3 workspaces (${totalFiles} source files).`,
      details: 'Scanned directly from shared/src, server/src, and client/src on disk.',
      assetKey: 'layers',
    },
  ];
  const edges: VisualEdge[] = [];
  for (const scan of scans) appendWorkspaceGraph(scan, nodes, edges);
  nodes.push(...RUNTIME_FLOW_NODES);
  edges.push(...RUNTIME_FLOW_EDGES);

  const levels: HierarchyLevel[] = SELF_ARCH_LEVELS.map((meta) => ({
    ...meta,
    nodeIds: nodes.filter((n) => n.level === meta.level).map((n) => n.id),
  }));

  return {
    kind: 'architecture',
    title: 'Verified Gemini Clone System Architecture',
    summary: `Live disk-verified architecture spanning 3 workspaces and ${totalFiles} source files.`,
    sourceType: 'verified_self_arch',
    nodes,
    edges,
    levels,
    assets: SELF_ARCH_ASSETS,
  };
}
