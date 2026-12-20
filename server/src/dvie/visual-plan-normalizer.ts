type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function clamp(v: unknown, max: number): unknown {
  if (typeof v !== 'string') return v;
  const s = v.trim();
  return s.length > max ? s.slice(0, max).trimEnd() : s;
}

function optStr(v: unknown, max: number): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  return s ? (s.length > max ? s.slice(0, max).trimEnd() : s) : undefined;
}

function optRef(v: unknown, ids: ReadonlySet<string>, selfId?: unknown): string | undefined {
  const s = optStr(v, 48);
  if (!s || s.toLowerCase() === 'null' || s.toLowerCase() === 'none') return undefined;
  if (s === selfId || !ids.has(s)) return undefined;
  return s;
}

function normalizeNode(n: unknown, ids: ReadonlySet<string>): unknown {
  if (!isObj(n)) return n;
  const id = clamp(n.id, 48);
  return {
    ...n,
    id,
    label: clamp(n.label, 80),
    category: clamp(n.category, 40),
    summary: clamp(n.summary, 240),
    details: optStr(n.details, 500),
    parentId: optRef(n.parentId, ids, id),
  };
}

function normalizeEdge(e: unknown): unknown {
  if (!isObj(e)) return e;
  return {
    ...e,
    id: clamp(e.id, 48),
    from: clamp(e.from, 48),
    to: clamp(e.to, 48),
    label: optStr(e.label, 60),
    kind: optStr(e.kind, 32),
  };
}

export function normalizeRawVisualPlan(raw: unknown): unknown {
  if (!isObj(raw)) return raw;
  const ids = new Set<string>();
  if (Array.isArray(raw.nodes)) {
    for (const n of raw.nodes) {
      if (isObj(n) && typeof n.id === 'string' && n.id.trim()) ids.add(n.id.trim().slice(0, 48));
    }
  }
  const nodes = Array.isArray(raw.nodes) ? raw.nodes.map((n) => normalizeNode(n, ids)) : raw.nodes;
  const edges = Array.isArray(raw.edges)
    ? raw.edges
        .filter(
          (e) =>
            !isObj(e) ||
            ids.size === 0 ||
            (ids.has(String(e.from ?? '').trim()) && ids.has(String(e.to ?? '').trim())),
        )
        .map(normalizeEdge)
    : raw.edges;
  const levels = Array.isArray(raw.levels)
    ? raw.levels.map((l) =>
        isObj(l) ? { ...l, title: clamp(l.title, 80), description: clamp(l.description, 200) } : l,
      )
    : raw.levels;
  const assets = Array.isArray(raw.assets)
    ? raw.assets.slice(0, 12).map((a) =>
        isObj(a)
          ? {
              ...a,
              id: clamp(a.id, 48),
              label: clamp(a.label, 80),
              caption: clamp(a.caption, 160),
              relatedNodeId: optRef(a.relatedNodeId, ids),
            }
          : a,
      )
    : raw.assets;
  return {
    ...raw,
    title: clamp(raw.title, 120),
    summary: clamp(raw.summary, 320),
    nodes,
    edges,
    levels,
    assets,
  };
}
