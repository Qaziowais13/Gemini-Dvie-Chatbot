import type { Scene3dPlan } from '@gemini-clone/shared';
import { useEffect, type Dispatch, type SetStateAction } from 'react';
import { fetchConversationVisuals3d } from '../services/scene3d-api';
import { getInitialToggleState, type ToggleStateMap } from '../utils/scene3d-visibility';
import { mapSavedVisuals3d } from './scene3d-state-types';

interface UseScene3dLoaderOptions {
  readonly activeConversationId: string | null;
  readonly setScenes: Dispatch<SetStateAction<Record<string, Scene3dPlan>>>;
  readonly setActiveMessageId: Dispatch<SetStateAction<string | null>>;
  readonly setToggleState: Dispatch<SetStateAction<ToggleStateMap>>;
  readonly setSelectedNodeId: Dispatch<SetStateAction<string | null>>;
  readonly setError: Dispatch<SetStateAction<string | null>>;
}

export function useScene3dLoader({
  activeConversationId,
  setScenes,
  setActiveMessageId,
  setToggleState,
  setSelectedNodeId,
  setError,
}: UseScene3dLoaderOptions): void {
  useEffect(() => {
    setScenes({});
    setActiveMessageId(null);
    setToggleState({});
    setSelectedNodeId(null);
    setError(null);
    if (!activeConversationId) return;

    let cancelled = false;
    void fetchConversationVisuals3d(activeConversationId)
      .then((res) => {
        if (cancelled || !Array.isArray(res?.visuals3d)) return;
        setScenes(mapSavedVisuals3d(res.visuals3d));
        const latest = res.visuals3d[res.visuals3d.length - 1];
        if (latest) {
          setActiveMessageId(latest.messageId);
          setToggleState(getInitialToggleState(latest.scene));
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [
    activeConversationId,
    setActiveMessageId,
    setError,
    setScenes,
    setSelectedNodeId,
    setToggleState,
  ]);
}
