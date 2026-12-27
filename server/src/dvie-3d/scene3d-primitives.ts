export type Obj = Record<string, unknown>;

export const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function isObj(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function clampNum(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
}

export function clampStr(v: unknown, max: number, fallback = ''): string {
  if (typeof v !== 'string') return fallback;
  const s = v.trim();
  return s ? s.slice(0, max).trimEnd() : fallback;
}

export function normalizeHex(v: unknown, fallback = '#60a5fa'): string {
  if (typeof v !== 'string') return fallback;
  const s = v.trim();
  return HEX_RE.test(s) ? s.toLowerCase() : fallback;
}

export function normalizeVec3(
  v: unknown,
  min: number,
  max: number,
  def: [number, number, number],
): [number, number, number] {
  if (!Array.isArray(v) || v.length < 3) return def;
  return [
    clampNum(Number(v[0]), min, max),
    clampNum(Number(v[1]), min, max),
    clampNum(Number(v[2]), min, max),
  ];
}
