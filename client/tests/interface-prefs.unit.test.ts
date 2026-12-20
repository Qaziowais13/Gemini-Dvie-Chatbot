import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_INTERFACE_PREFS,
  INTERFACE_PREFS_STORAGE_KEY,
  loadInterfacePrefs,
  sanitizeInterfacePrefs,
  saveInterfacePrefs,
  type InterfacePrefs,
} from '../src/dvie/utils/interface-prefs';
import { applyInterfacePrefs } from '../src/dvie/utils/interface-prefs-store';

afterEach(() => {
  window.localStorage.clear();
  applyInterfacePrefs(DEFAULT_INTERFACE_PREFS);
});

describe('interface-prefs utilities & store', () => {
  it('returns defaults when empty and persists valid preferences round-trip', () => {
    expect(loadInterfacePrefs()).toEqual(DEFAULT_INTERFACE_PREFS);

    const custom: InterfacePrefs = {
      accent: 'aurora-violet',
      bgStyle: 'aurora',
      motion: 'subtle',
      intensity: 0.8,
      speed: 'slow',
      showParticles: false,
      showFloatingShapes: true,
      subtleMotion: false,
    };
    saveInterfacePrefs(custom);
    expect(loadInterfacePrefs()).toEqual(custom);
  });

  it('recovers gracefully from corrupt JSON and clamps out-of-range values', () => {
    window.localStorage.setItem(INTERFACE_PREFS_STORAGE_KEY, '{not-valid-json');
    expect(loadInterfacePrefs()).toEqual(DEFAULT_INTERFACE_PREFS);

    const sanitized = sanitizeInterfacePrefs({
      accent: 'invalid-color',
      bgStyle: 'particles',
      motion: 'reduced',
      intensity: 99,
      speed: 'fast',
      showParticles: 'yes',
    });
    expect(sanitized.accent).toBe('gemini-blue');
    expect(sanitized.bgStyle).toBe('particles');
    expect(sanitized.motion).toBe('reduced');
    expect(sanitized.intensity).toBe(1);
    expect(sanitized.speed).toBe('fast');
    expect(sanitized.showParticles).toBe(true);
  });

  it('applies orthogonal data-* attributes and CSS variables, and resets cleanly', () => {
    applyInterfacePrefs({
      ...DEFAULT_INTERFACE_PREFS,
      accent: 'cyber-cyan',
      bgStyle: 'grid',
      motion: 'reduced',
      intensity: 0.4,
      speed: 'fast',
    });

    const root = document.documentElement;
    expect(root.getAttribute('data-accent')).toBe('cyber-cyan');
    expect(root.getAttribute('data-bg-style')).toBe('grid');
    expect(root.getAttribute('data-motion')).toBe('reduced');
    expect(root.style.getPropertyValue('--dvie-bg-intensity')).toBe('0.4');
    expect(root.style.getPropertyValue('--dvie-anim-speed')).toBe('0.6');

    applyInterfacePrefs(DEFAULT_INTERFACE_PREFS);
    expect(root.getAttribute('data-accent')).toBe('gemini-blue');
    expect(root.getAttribute('data-bg-style')).toBe('none');
    expect(root.getAttribute('data-motion')).toBe('full');
  });
});
