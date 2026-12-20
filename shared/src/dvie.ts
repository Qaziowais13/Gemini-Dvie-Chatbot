export type DvieMode = 'auto' | 'explore' | 'off';

export type VisualKind =
  | 'workflow'
  | 'architecture'
  | 'interaction'
  | 'decision_tree'
  | 'knowledge_graph'
  | 'pipeline'
  | 'dependency_graph'
  | 'conceptual'
  | 'lifecycle'
  | 'illustration';

export type VisualSourceType = 'ai_generated' | 'verified_self_arch' | 'rule_fallback';

export type VisualStatusStage =
  | 'idle'
  | 'analyzing'
  | 'planning'
  | 'building_graph'
  | 'resolving_assets'
  | 'ready'
  | 'skipped'
  | 'unavailable';

export type DvieAssistantState =
  'idle' | 'processing' | 'streaming' | 'visualizing' | 'completed' | 'error';

export type VisualHierarchyLevel = 1 | 2 | 3 | 4 | 5;

export interface VisualNode {
  readonly id: string;
  readonly label: string;
  readonly level: VisualHierarchyLevel;
  readonly category: string;
  readonly summary: string;
  readonly details?: string;
  readonly parentId?: string;
  readonly assetKey?: string;
}

export interface VisualEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly label?: string;
  readonly kind?: string;
}

export interface HierarchyLevel {
  readonly level: VisualHierarchyLevel;
  readonly title: string;
  readonly description: string;
  readonly nodeIds: readonly string[];
}

export interface VisualAssetRef {
  readonly id: string;
  readonly label: string;
  readonly iconKey: string;
  readonly caption: string;
  readonly relatedNodeId?: string;
}

export interface VisualPlan {
  readonly kind: VisualKind;
  readonly title: string;
  readonly summary: string;
  readonly sourceType: VisualSourceType;
  readonly nodes: readonly VisualNode[];
  readonly edges: readonly VisualEdge[];
  readonly levels: readonly HierarchyLevel[];
  readonly assets: readonly VisualAssetRef[];
}

export interface SavedMessageVisual {
  readonly messageId: string;
  readonly plan: VisualPlan;
  readonly createdAt: string;
}
