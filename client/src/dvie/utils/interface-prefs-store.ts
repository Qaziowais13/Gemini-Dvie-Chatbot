import {
  DEFAULT_INTERFACE_PREFS,
  getSpeedMultiplier,
  loadInterfacePrefs,
  type InterfacePrefs,
} from './interface-prefs';

type PrefsListener = () => void;

let activePrefs: InterfacePrefs = DEFAULT_INTERFACE_PREFS;
const listeners = new Set<PrefsListener>();

export function getActiveInterfacePrefs(): InterfacePrefs {
  return activePrefs;
}

export function subscribeInterfacePrefs(listener: PrefsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function applyInterfacePrefs(prefs: InterfacePrefs): void {
  activePrefs = prefs;
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-accent', prefs.accent);
    root.setAttribute('data-bg-style', prefs.bgStyle);
    root.setAttribute('data-motion', prefs.motion);
    root.style.setProperty('--dvie-bg-intensity', String(prefs.intensity));
    root.style.setProperty('--dvie-anim-speed', getSpeedMultiplier(prefs.speed));
  }
  for (const listener of listeners) {
    listener();
  }
}

export function initInterfacePrefs(): InterfacePrefs {
  const loaded = loadInterfacePrefs();
  applyInterfacePrefs(loaded);
  return loaded;
}
