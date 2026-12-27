import type { SavedMessageVisual3d, Scene3dPlan, VerifiedModelId } from '@gemini-clone/shared';
import type { ToggleStateMap } from '../utils/scene3d-visibility';

export interface UseScene3dStateOptions {
  readonly activeConversationId: string | null;
  readonly selectedModelId?: VerifiedModelId;
}

export interface Scene3dState {
  readonly scenesByMessageId: Readonly<Record<string, Scene3dPlan>>;
  readonly activeMessageId: string | null;
  readonly activeScene: Scene3dPlan | null;
  readonly isGenerating: boolean;
  readonly error: string | null;
  readonly toggleState: ToggleStateMap;
  readonly isPlaying: boolean;
  readonly flowSpeed: number;
  readonly showLabels: boolean;
  readonly showWireframe: boolean;
  readonly autoRotate: boolean;
  readonly selectedNodeId: string | null;
  readonly resetSignal: number;
  readonly generateForMessage: (messageId: string, force?: boolean) => Promise<void>;
  readonly clearForNewChat: () => void;
  readonly handleToggle: (toggleId: string) => void;
  readonly setIsPlaying: (value: boolean) => void;
  readonly setFlowSpeed: (speed: number) => void;
  readonly setShowLabels: (value: boolean) => void;
  readonly setShowWireframe: (value: boolean) => void;
  readonly setAutoRotate: (value: boolean) => void;
  readonly setSelectedNodeId: (nodeId: string | null) => void;
  readonly triggerResetCamera: () => void;
}

export function mapSavedVisuals3d(
  items: readonly SavedMessageVisual3d[],
): Record<string, Scene3dPlan> {
  const result: Record<string, Scene3dPlan> = {};
  for (const item of items) {
    result[item.messageId] = item.scene;
  }
  return result;
}
