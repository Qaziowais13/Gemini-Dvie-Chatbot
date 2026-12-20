export type AccentPreset = 'gemini-blue' | 'aurora-violet' | 'cyber-cyan' | 'emerald';
export type BgStyle = 'none' | 'gradient' | 'aurora' | 'particles' | 'grid';
export type MotionMode = 'full' | 'subtle' | 'reduced';
export type AnimSpeed = 'slow' | 'normal' | 'fast';

export interface InterfacePrefs {
  readonly accent: AccentPreset;
  readonly bgStyle: BgStyle;
  readonly motion: MotionMode;
  readonly intensity: number;
  readonly speed: AnimSpeed;
  readonly showParticles: boolean;
  readonly showFloatingShapes: boolean;
  readonly subtleMotion: boolean;
}

export const INTERFACE_PREFS_STORAGE_KEY = 'gemini-clone-ui-prefs';

export const DEFAULT_INTERFACE_PREFS: InterfacePrefs = {
  accent: 'gemini-blue',
  bgStyle: 'none',
  motion: 'full',
  intensity: 0.6,
  speed: 'normal',
  showParticles: true,
  showFloatingShapes: true,
  subtleMotion: true,
};

const ACCENTS = new Set<string>(['gemini-blue', 'aurora-violet', 'cyber-cyan', 'emerald']);
const BG_STYLES = new Set<string>(['none', 'gradient', 'aurora', 'particles', 'grid']);
const MOTIONS = new Set<string>(['full', 'subtle', 'reduced']);
const SPEEDS = new Set<string>(['slow', 'normal', 'fast']);
const SPEED_MULT: Readonly<Record<AnimSpeed, string>> = { slow: '1.6', normal: '1', fast: '0.6' };

function pickEnum<T extends string>(val: unknown, allowed: ReadonlySet<string>, fallback: T): T {
  return typeof val === 'string' && allowed.has(val) ? (val as T) : fallback;
}

function pickBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function clampIntensity(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return DEFAULT_INTERFACE_PREFS.intensity;
  return Math.round(Math.min(1, Math.max(0.2, val)) * 100) / 100;
}

export function sanitizeInterfacePrefs(raw: unknown): InterfacePrefs {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_INTERFACE_PREFS;
  const r = raw as Record<string, unknown>;
  return {
    accent: pickEnum(r.accent, ACCENTS, DEFAULT_INTERFACE_PREFS.accent),
    bgStyle: pickEnum(r.bgStyle, BG_STYLES, DEFAULT_INTERFACE_PREFS.bgStyle),
    motion: pickEnum(r.motion, MOTIONS, DEFAULT_INTERFACE_PREFS.motion),
    intensity: clampIntensity(r.intensity),
    speed: pickEnum(r.speed, SPEEDS, DEFAULT_INTERFACE_PREFS.speed),
    showParticles: pickBool(r.showParticles, DEFAULT_INTERFACE_PREFS.showParticles),
    showFloatingShapes: pickBool(r.showFloatingShapes, DEFAULT_INTERFACE_PREFS.showFloatingShapes),
    subtleMotion: pickBool(r.subtleMotion, DEFAULT_INTERFACE_PREFS.subtleMotion),
  };
}

export function loadInterfacePrefs(): InterfacePrefs {
  try {
    const raw = window.localStorage.getItem(INTERFACE_PREFS_STORAGE_KEY);
    return raw ? sanitizeInterfacePrefs(JSON.parse(raw)) : DEFAULT_INTERFACE_PREFS;
  } catch {
    return DEFAULT_INTERFACE_PREFS;
  }
}

export function saveInterfacePrefs(prefs: InterfacePrefs): void {
  try {
    window.localStorage.setItem(INTERFACE_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or restricted environment failures.
  }
}

export function getSpeedMultiplier(speed: AnimSpeed): string {
  return SPEED_MULT[speed];
}
