import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  DEFAULT_INTERFACE_PREFS,
  loadInterfacePrefs,
  saveInterfacePrefs,
  type InterfacePrefs,
} from '../utils/interface-prefs';
import {
  applyInterfacePrefs,
  getActiveInterfacePrefs,
  subscribeInterfacePrefs,
} from '../utils/interface-prefs-store';

export function useActiveInterfacePrefs(): InterfacePrefs {
  return useSyncExternalStore(
    subscribeInterfacePrefs,
    getActiveInterfacePrefs,
    () => DEFAULT_INTERFACE_PREFS,
  );
}

export function useInterfacePrefs() {
  const [savedPrefs, setSavedPrefs] = useState<InterfacePrefs>(loadInterfacePrefs);
  const [previewPrefs, setPreviewPrefs] = useState<InterfacePrefs | null>(null);
  const effectivePrefs = previewPrefs ?? savedPrefs;

  useEffect(() => {
    applyInterfacePrefs(effectivePrefs);
  }, [effectivePrefs]);

  const startPreview = useCallback(() => {
    setPreviewPrefs(savedPrefs);
  }, [savedPrefs]);

  const updatePreview = useCallback(
    (patch: Partial<InterfacePrefs>) => {
      setPreviewPrefs((cur) => ({ ...(cur ?? savedPrefs), ...patch }));
    },
    [savedPrefs],
  );

  const applyPrefs = useCallback(() => {
    const next = previewPrefs ?? savedPrefs;
    setSavedPrefs(next);
    saveInterfacePrefs(next);
    setPreviewPrefs(null);
    applyInterfacePrefs(next);
  }, [previewPrefs, savedPrefs]);

  const cancelPreview = useCallback(() => {
    setPreviewPrefs(null);
    applyInterfacePrefs(savedPrefs);
  }, [savedPrefs]);

  const resetDefaults = useCallback(() => {
    setSavedPrefs(DEFAULT_INTERFACE_PREFS);
    saveInterfacePrefs(DEFAULT_INTERFACE_PREFS);
    setPreviewPrefs(null);
    applyInterfacePrefs(DEFAULT_INTERFACE_PREFS);
  }, []);

  return {
    prefs: effectivePrefs,
    savedPrefs,
    isPreviewing: previewPrefs !== null,
    startPreview,
    updatePreview,
    applyPrefs,
    cancelPreview,
    resetDefaults,
  };
}
