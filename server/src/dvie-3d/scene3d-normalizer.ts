import { PRIMITIVE_KINDS, type PrimitiveKind } from '@gemini-clone/shared';
import {
  HEX_RE,
  clampNum,
  clampStr,
  ensureReferencedToggles,
  isObj,
  normalizeHex,
  normalizeVec3,
} from './scene3d-primitives.js';

const PRIMITIVE_SET = new Set<string>(PRIMITIVE_KINDS);

function normNode(n: unknown, idx: number): unknown {
  if (!isObj(n)) return n;
  const rawPrim = typeof n.primitive === 'string' ? n.primitive.trim().toLowerCase() : '';
  const primitive: PrimitiveKind = PRIMITIVE_SET.has(rawPrim)
    ? (rawPrim as PrimitiveKind)
    : 'sphere';
  const details = clampStr(n.details, 500);
  const opacity = typeof n.opacity === 'number' ? clampNum(n.opacity, 0.15, 1) : undefined;
  return {
    id: clampStr(n.id, 48, `node_${idx + 1}`),
    label: clampStr(n.label, 80, `Component ${idx + 1}`),
    category: clampStr(n.category, 40, 'component'),
    primitive,
    position: normalizeVec3(n.position, -20, 20, [idx * 1.2 - 2, 0, 0]),
    scale: normalizeVec3(n.scale, 0.1, 8, [1, 1, 1]),
    ...(Array.isArray(n.rotation) && n.rotation.length >= 3
      ? { rotation: normalizeVec3(n.rotation, -6.3, 6.3, [0, 0, 0]) }
      : {}),
    color: normalizeHex(n.color, '#6366f1'),
    ...(opacity !== undefined ? { opacity } : {}),
    layerId: clampStr(n.layerId, 48, 'layer_main'),
    summary: clampStr(n.summary, 240, 'Interactive 3D scene element.'),
    ...(details ? { details } : {}),
  };
}

function normFlow(f: unknown, idx: number): unknown {
  if (!isObj(f)) return f;
  const rawPts = Array.isArray(f.points) ? f.points : [];
  const points = rawPts
    .filter((pt) => Array.isArray(pt) && pt.length >= 3)
    .slice(0, 12)
    .map((pt) => normalizeVec3(pt, -20, 20, [0, 0, 0]));
  const count =
    typeof f.particleCount === 'number' ? Math.round(clampNum(f.particleCount, 2, 60)) : undefined;
  const tubeColor =
    typeof f.tubeColor === 'string' && HEX_RE.test(f.tubeColor.trim())
      ? f.tubeColor.trim().toLowerCase()
      : undefined;
  return {
    id: clampStr(f.id, 48, `flow_${idx + 1}`),
    label: clampStr(f.label, 80, `Flow ${idx + 1}`),
    points,
    particleColor: normalizeHex(f.particleColor, '#ef4444'),
    ...(tubeColor ? { tubeColor } : {}),
    speed: clampNum(Number(f.speed ?? 1), 0.1, 4),
    ...(count !== undefined ? { particleCount: count } : {}),
    ...(typeof f.bidirectional === 'boolean' ? { bidirectional: f.bidirectional } : {}),
    toggleId: clampStr(f.toggleId, 48, `toggle_flow_${idx + 1}`),
  };
}

function normToggle(t: unknown, idx: number): unknown {
  if (!isObj(t)) return t;
  return {
    id: clampStr(t.id, 48, `toggle_${idx + 1}`),
    label: clampStr(t.label, 60, `Group ${idx + 1}`),
    kind: t.kind === 'layer' ? 'layer' : 'flow',
    color: normalizeHex(t.color, '#3b82f6'),
    defaultOn: typeof t.defaultOn === 'boolean' ? t.defaultOn : true,
  };
}

export function normalizeRawScene3dPlan(raw: unknown): unknown {
  if (!isObj(raw)) return raw;
  const nodes = Array.isArray(raw.nodes) ? raw.nodes.map(normNode) : raw.nodes;
  const flows = Array.isArray(raw.flows) ? raw.flows.map(normFlow) : [];
  const baseToggles = Array.isArray(raw.toggles) ? raw.toggles.slice(0, 16).map(normToggle) : [];
  const toggles = Array.isArray(nodes)
    ? ensureReferencedToggles(nodes, flows, baseToggles, 16)
    : baseToggles;
  return {
    title: clampStr(raw.title, 120, 'Interactive 3D Scene'),
    domain: clampStr(raw.domain, 60, 'General'),
    summary: clampStr(raw.summary, 320, 'Interactive 3D runtime visualization.'),
    ...(Array.isArray(raw.cameraPosition) && raw.cameraPosition.length >= 3
      ? { cameraPosition: normalizeVec3(raw.cameraPosition, -20, 20, [0, 4, 10]) }
      : {}),
    nodes,
    flows,
    toggles,
  };
}
