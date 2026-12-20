import type { DvieMode, SseVisualPlanEvent, SseVisualStatusEvent } from '@gemini-clone/shared';
import { useCallback, useMemo, useState } from 'react';
import * as helpers from './dvie-state-helpers';
import { EMPTY_VISUAL_STORE, useDvieLoader, type DvieVisualStatusState } from './use-dvie-loader';

export function useDvieState(activeConversationId: string | null) {
  const [store, setStore] = useState(EMPTY_VISUAL_STORE);
  const [status, setStatus] = useState<DvieVisualStatusState>({ stage: 'idle', label: '' });
  const [dvieMode, setDvieModeState] = useState<DvieMode>(helpers.readStoredDvieMode);
  const [panelOpen, setPanelOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileTab, setMobileTab] = useState<helpers.DvieMobileTab>('chat');

  const { loadSelfArchitecture } = useDvieLoader({
    activeConversationId,
    setStore,
    setStatus,
    setPanelOpen,
    setMobileTab,
  });

  const setDvieMode = useCallback((mode: DvieMode) => {
    setDvieModeState(mode);
    helpers.saveDvieMode(mode);
  }, []);

  const setSelectedNodeId = useCallback((nodeId: string | null) => {
    setStore((cur) => ({ ...cur, selectedNodeId: nodeId }));
  }, []);

  const handleVisualStatus = useCallback((evt: SseVisualStatusEvent) => {
    setStatus({ stage: evt.stage, label: evt.label });
    if (helpers.shouldAutoOpenVisualPanel(evt.stage)) setPanelOpen(true);
  }, []);

  const handleVisualPlan = useCallback((evt: SseVisualPlanEvent) => {
    setStore((cur) => ({
      byMessageId: { ...cur.byMessageId, [evt.messageId]: evt.visual },
      activeId: evt.messageId,
      selectedNodeId: null,
    }));
    setStatus({ stage: 'ready', label: '' });
    setPanelOpen(true);
  }, []);

  const selectMessageVisual = useCallback((messageId: string) => {
    setStore((cur) => ({ ...cur, activeId: messageId, selectedNodeId: null }));
    setStatus({ stage: 'ready', label: '' });
    setPanelOpen(true);
    setMobileTab('visual');
  }, []);

  const clearForNewChat = useCallback(() => {
    setStore(EMPTY_VISUAL_STORE);
    setStatus({ stage: 'idle', label: '' });
    setIsFullscreen(false);
    setMobileTab('chat');
  }, []);

  const activeVisual = store.activeId ? (store.byMessageId[store.activeId] ?? null) : null;
  const visualMessageIds = useMemo(
    () => new Set(Object.keys(store.byMessageId).filter((k) => k !== helpers.SELF_ARCH_KEY)),
    [store.byMessageId],
  );

  return {
    visualsByMessageId: store.byMessageId,
    visualMessageIds,
    activeMessageId: store.activeId,
    activeVisual,
    selectedNodeId: store.selectedNodeId,
    visualStage: status.stage,
    visualStageLabel: status.label,
    dvieMode,
    panelOpen,
    isFullscreen,
    mobileTab,
    setDvieMode,
    setPanelOpen,
    setIsFullscreen,
    setMobileTab,
    setSelectedNodeId,
    loadSelfArchitecture,
    selectMessageVisual,
    handleVisualStatus,
    handleVisualPlan,
    clearForNewChat,
  };
}

export type DvieState = ReturnType<typeof useDvieState>;
