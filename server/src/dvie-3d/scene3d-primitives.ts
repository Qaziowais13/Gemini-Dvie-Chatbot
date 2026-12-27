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

export function ensureReferencedToggles(
  nodes: readonly unknown[],
  flows: readonly unknown[],
  toggles: readonly unknown[],
  maxToggles = 16,
): unknown[] {
  const result = [...toggles];
  const existing = new Set<string>();
  for (const t of result) {
    if (isObj(t) && typeof t.id === 'string') existing.add(t.id);
  }
  for (const f of flows) {
    if (result.length >= maxToggles || !isObj(f) || typeof f.toggleId !== 'string') continue;
    if (!existing.has(f.toggleId)) {
      existing.add(f.toggleId);
      result.push({
        id: f.toggleId,
        label: clampStr(f.label, 60, f.toggleId),
        kind: 'flow',
        color: normalizeHex(f.particleColor, '#ef4444'),
        defaultOn: true,
      });
    }
  }
  for (const n of nodes) {
    if (result.length >= maxToggles || !isObj(n) || typeof n.layerId !== 'string') continue;
    if (!existing.has(n.layerId)) {
      existing.add(n.layerId);
      result.push({
        id: n.layerId,
        label: clampStr(n.category, 60, n.layerId),
        kind: 'layer',
        color: normalizeHex(n.color, '#6366f1'),
        defaultOn: true,
      });
    }
  }
  return result;
}
