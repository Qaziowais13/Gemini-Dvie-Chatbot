import type { Scene3dPlan } from '@gemini-clone/shared';
import { useCallback, useState } from 'react';
import { generateScene3d } from '../services/scene3d-api';
import {
  getInitialToggleState,
  toggleGroup,
  type ToggleStateMap,
} from '../utils/scene3d-visibility';
import type { Scene3dState, UseScene3dStateOptions } from './scene3d-state-types';
import { useScene3dControls } from './use-scene3d-controls';
import { useScene3dLoader } from './use-scene3d-loader';

export function useScene3dState(opts: UseScene3dStateOptions): Scene3dState {
  const { activeConversationId, selectedModelId } = opts;
  const [scenesByMessageId, setScenes] = useState<Record<string, Scene3dPlan>>({});
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toggleState, setToggleState] = useState<ToggleStateMap>({});
  const controls = useScene3dControls();
  const { setSelectedNodeId } = controls;

  useScene3dLoader({
    activeConversationId,
    setScenes,
    setActiveMessageId,
    setToggleState,
    setSelectedNodeId,
    setError,
  });

  const activateScene = useCallback(
    (msgId: string, scene: Scene3dPlan) => {
      setActiveMessageId(msgId);
      setToggleState(getInitialToggleState(scene));
      setSelectedNodeId(null);
      setError(null);
    },
    [setSelectedNodeId],
  );

  const generateForMessage = useCallback(
    async (messageId: string, force = false) => {
      if (!activeConversationId) return;
      const cached = scenesByMessageId[messageId];
      if (!force && cached) {
        activateScene(messageId, cached);
        return;
      }
      setIsGenerating(true);
      setError(null);
      try {
        const res = await generateScene3d(activeConversationId, messageId, {
          force,
          modelId: selectedModelId,
        });
        setScenes((cur) => ({ ...cur, [res.visual3d.messageId]: res.visual3d.scene }));
        activateScene(res.visual3d.messageId, res.visual3d.scene);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to generate 3D visualization.');
      } finally {
        setIsGenerating(false);
      }
    },
    [activateScene, activeConversationId, scenesByMessageId, selectedModelId],
  );

  const clearForNewChat = useCallback(() => {
    setScenes({});
    setActiveMessageId(null);
    setToggleState({});
    setSelectedNodeId(null);
    setError(null);
    setIsGenerating(false);
  }, [setSelectedNodeId]);

  const handleToggle = useCallback((id: string) => setToggleState((c) => toggleGroup(c, id)), []);
  const activeScene = activeMessageId ? (scenesByMessageId[activeMessageId] ?? null) : null;

  return {
    ...controls,
    scenesByMessageId,
    activeMessageId,
    activeScene,
    isGenerating,
    error,
    toggleState,
    generateForMessage,
    clearForNewChat,
    handleToggle,
  };
}
