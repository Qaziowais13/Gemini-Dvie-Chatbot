import type {
  DvieMode,
  SavedMessageVisual,
  VisualKind,
  VisualPlan,
  VisualSourceType,
  VisualStatusStage,
} from './dvie.js';

export const DVIE_MODES: readonly DvieMode[] = ['auto', 'explore', 'off'];

export const VISUAL_KINDS: readonly VisualKind[] = [
  'workflow',
  'architecture',
  'interaction',
  'decision_tree',
  'knowledge_graph',
  'pipeline',
  'dependency_graph',
  'conceptual',
  'lifecycle',
  'illustration',
];

export const VISUAL_SOURCE_TYPES: readonly VisualSourceType[] = [
  'ai_generated',
  'verified_self_arch',
  'rule_fallback',
];

export interface SseVisualStatusEvent {
  readonly messageId: string;
  readonly stage: VisualStatusStage;
  readonly label: string;
}

export interface SseVisualPlanEvent {
  readonly messageId: string;
  readonly visual: VisualPlan;
}

export interface SelfArchitectureResponse {
  readonly visual: VisualPlan;
}

export interface ConversationVisualsResponse {
  readonly visuals: readonly SavedMessageVisual[];
}
