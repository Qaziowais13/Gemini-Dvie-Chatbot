import type { VisualAssetRef, VisualPlan } from '@gemini-clone/shared';

export const ALLOWED_ASSET_KEYS = [
  'layers',
  'server',
  'database',
  'monitor',
  'sparkles',
  'cpu',
  'network',
  'workflow',
  'git-branch',
  'shield',
  'file-code',
  'package',
  'folder',
  'globe',
  'lock',
  'zap',
  'message-square',
  'check-circle',
  'box',
  'compass',
] as const;

const ALLOWED_SET = new Set<string>(ALLOWED_ASSET_KEYS);

const KEYWORD_ICON_RULES: readonly { readonly re: RegExp; readonly icon: string }[] = [
  { re: /\b(db|sql|sqlite|database|storage|cache|repo|store)\b/i, icon: 'database' },
  { re: /\b(api|server|backend|express|service|route|controller)\b/i, icon: 'server' },
  { re: /\b(ui|client|spa|browser|react|frontend|view|panel)\b/i, icon: 'monitor' },
  { re: /\b(auth|security|guard|validate|owasp|shield|rate)\b/i, icon: 'shield' },
  { re: /\b(ai|llm|gemini|model|prompt|think|spark)\b/i, icon: 'sparkles' },
  { re: /\b(decision|branch|condition|if|switch|route)\b/i, icon: 'git-branch' },
  { re: /\b(flow|step|pipeline|stage|process|workflow)\b/i, icon: 'workflow' },
  { re: /\b(http|sse|stream|network|socket|protocol|webhook)\b/i, icon: 'network' },
  { re: /\b(code|schema|contract|type|module)\b/i, icon: 'file-code' },
  { re: /\b(system|layer|architecture|overview)\b/i, icon: 'layers' },
];

export function isAllowedAssetKey(key: string): boolean {
  return ALLOWED_SET.has(key);
}

export function resolveNodeIconKey(category: string, label: string, existing?: string): string {
  if (existing && ALLOWED_SET.has(existing)) {
    return existing;
  }
  const haystack = `${category} ${label}`;
  for (const rule of KEYWORD_ICON_RULES) {
    if (rule.re.test(haystack)) {
      return rule.icon;
    }
  }
  return 'box';
}

export function enrichVisualPlanAssets(plan: VisualPlan): VisualPlan {
  const nodeIds = new Set(plan.nodes.map((n) => n.id));
  const enrichedNodes = plan.nodes.map((node) => ({
    ...node,
    assetKey: resolveNodeIconKey(node.category, node.label, node.assetKey),
  }));

  const cleanedAssets: VisualAssetRef[] = plan.assets
    .filter((a) => !a.relatedNodeId || nodeIds.has(a.relatedNodeId))
    .slice(0, 12)
    .map((asset) => ({
      ...asset,
      iconKey: resolveNodeIconKey(asset.label, asset.caption, asset.iconKey),
    }));

  const finalAssets: VisualAssetRef[] =
    cleanedAssets.length > 0
      ? cleanedAssets
      : enrichedNodes.slice(0, 4).map((node, index) => ({
          id: `asset-auto-${index + 1}`,
          label: node.label,
          iconKey: node.assetKey,
          caption: node.summary.slice(0, 120),
          relatedNodeId: node.id,
        }));

  return { ...plan, nodes: enrichedNodes, assets: finalAssets };
}
