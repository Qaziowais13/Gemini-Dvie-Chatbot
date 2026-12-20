import type { VisualPlan, VisualStatusStage } from '@gemini-clone/shared';
import { useCallback, useEffect, useRef, type Dispatch, type SetStateAction } from 'react';
import { fetchConversationVisuals, fetchSelfArchitecture } from '../services/dvie-api';
import { mapSavedVisuals, SELF_ARCH_KEY, type DvieMobileTab } from './dvie-state-helpers';

export interface DvieVisualStore {
  readonly byMessageId: Record<string, VisualPlan>;
  readonly activeId: string | null;
  readonly selectedNodeId: string | null;
}

export const EMPTY_VISUAL_STORE: DvieVisualStore = {
  byMessageId: {},
  activeId: null,
  selectedNodeId: null,
};

export interface DvieVisualStatusState {
  readonly stage: VisualStatusStage;
  readonly label: string;
}

export interface DvieLoaderDeps {
  readonly activeConversationId: string | null;
  readonly setStore: Dispatch<SetStateAction<DvieVisualStore>>;
  readonly setStatus: Dispatch<SetStateAction<DvieVisualStatusState>>;
  readonly setPanelOpen: Dispatch<SetStateAction<boolean>>;
  readonly setMobileTab: Dispatch<SetStateAction<DvieMobileTab>>;
}

export function useDvieLoader(deps: DvieLoaderDeps) {
  const { activeConversationId, setStore, setStatus, setPanelOpen, setMobileTab } = deps;
  const prevConvIdRef = useRef<string | null>(null);

  useEffect(() => {
    const prevId = prevConvIdRef.current;
    prevConvIdRef.current = activeConversationId;
    if (!activeConversationId || (prevId !== null && prevId !== activeConversationId)) {
      setStore(EMPTY_VISUAL_STORE);
      setStatus({ stage: 'idle', label: '' });
    }
    if (!activeConversationId) return;

    let cancelled = false;
    void fetchConversationVisuals(activeConversationId)
      .then((res) => {
        if (cancelled || !Array.isArray(res?.visuals) || res.visuals.length === 0) return;
        const mapped = mapSavedVisuals(res.visuals);
        const latest = res.visuals[res.visuals.length - 1];
        setStore((cur) => ({
          byMessageId: { ...mapped, ...cur.byMessageId },
          activeId: cur.activeId ?? latest?.messageId ?? null,
          selectedNodeId: cur.selectedNodeId,
        }));
        if (latest) {
          setStatus((cur) => (cur.stage === 'idle' ? { stage: 'ready', label: '' } : cur));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [activeConversationId, setStatus, setStore]);

  const loadSelfArchitecture = useCallback(async () => {
    setPanelOpen(true);
    setMobileTab('visual');
    setStatus({ stage: 'analyzing', label: 'Scanning verified repository architecture...' });
    try {
      const res = await fetchSelfArchitecture();
      setStore((cur) => ({
        byMessageId: { ...cur.byMessageId, [SELF_ARCH_KEY]: res.visual },
        activeId: SELF_ARCH_KEY,
        selectedNodeId: null,
      }));
      setStatus({ stage: 'ready', label: '' });
    } catch {
      setStatus({
        stage: 'unavailable',
        label: 'Unable to load verified app architecture right now.',
      });
    }
  }, [setMobileTab, setPanelOpen, setStatus, setStore]);

  return { loadSelfArchitecture };
}
