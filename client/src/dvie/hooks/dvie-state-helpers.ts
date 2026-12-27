import type {
  DvieAssistantState,
  DvieMode,
  SavedMessageVisual,
  VisualPlan,
  VisualStatusStage,
} from '@gemini-clone/shared';

export const DVIE_MODE_STORAGE_KEY = 'gemini-clone-dvie-mode';
export const SELF_ARCH_KEY = '__self_architecture__';

export type DvieMobileTab = 'chat' | 'visual';
export type DviePanelTab = 'graph' | 'hierarchy' | 'assets' | '3d';

const BUILDING_STAGES: ReadonlySet<VisualStatusStage> = new Set([
  'analyzing',
  'planning',
  'building_graph',
  'resolving_assets',
]);

const AUTO_OPEN_STAGES: ReadonlySet<VisualStatusStage> = new Set([
  'planning',
  'building_graph',
  'resolving_assets',
]);

export function isVisualBuildingStage(stage: VisualStatusStage): boolean {
  return BUILDING_STAGES.has(stage);
}

export function shouldAutoOpenVisualPanel(stage: VisualStatusStage): boolean {
  return AUTO_OPEN_STAGES.has(stage);
}

export function readStoredDvieMode(): DvieMode {
  try {
    const saved = window.localStorage.getItem(DVIE_MODE_STORAGE_KEY);
    if (saved === 'auto' || saved === 'explore' || saved === 'off') {
      return saved;
    }
  } catch {
    return 'auto';
  }
  return 'auto';
}

export function saveDvieMode(mode: DvieMode): void {
  try {
    window.localStorage.setItem(DVIE_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / privacy restrictions.
  }
}

export function mapSavedVisuals(items: readonly SavedMessageVisual[]): Record<string, VisualPlan> {
  const result: Record<string, VisualPlan> = {};
  for (const item of items) {
    result[item.messageId] = item.plan;
  }
  return result;
}

export interface AssistantStateInput {
  readonly isStreaming: boolean;
  readonly hasError: boolean;
  readonly hasReceivedDelta: boolean;
  readonly visualStage: VisualStatusStage;
  readonly hasMessages: boolean;
}

export function deriveAssistantState(input: AssistantStateInput): DvieAssistantState {
  if (isVisualBuildingStage(input.visualStage)) return 'visualizing';
  if (input.isStreaming) return input.hasReceivedDelta ? 'streaming' : 'processing';
  if (input.hasError) return 'error';
  if (input.hasMessages || input.visualStage === 'ready') return 'completed';
  return 'idle';
}
