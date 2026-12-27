import { PRIMITIVE_KINDS, type Scene3dPlan } from '@gemini-clone/shared';
import { z } from 'zod';
import { badRequestError } from '../errors/app-error.js';
import { normalizeRawScene3dPlan } from './scene3d-normalizer.js';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const finiteVec3 = z.tuple([z.number().finite(), z.number().finite(), z.number().finite()]);

const nodeSchema = z.object({
  id: z.string().min(1).max(48),
  label: z.string().min(1).max(80),
  category: z.string().min(1).max(40),
  primitive: z.enum(PRIMITIVE_KINDS),
  position: finiteVec3,
  scale: z.tuple([
    z.number().min(0.1).max(5),
    z.number().min(0.1).max(5),
    z.number().min(0.1).max(5),
  ]),
  rotation: finiteVec3.optional(),
  color: hexColor,
  opacity: z.number().min(0.1).max(1).optional(),
  layerId: z.string().min(1).max(48),
  summary: z.string().min(1).max(240),
  details: z.string().min(1).max(500).optional(),
});

const flowSchema = z.object({
  id: z.string().min(1).max(48),
  label: z.string().min(1).max(80),
  points: z.array(finiteVec3).min(2).max(12),
  particleColor: hexColor,
  tubeColor: hexColor.optional(),
  speed: z.number().min(0.1).max(4),
  particleCount: z.number().int().min(2).max(16).optional(),
  bidirectional: z.boolean().optional(),
  toggleId: z.string().min(1).max(48),
});

const toggleSchema = z.object({
  id: z.string().min(1).max(48),
  label: z.string().min(1).max(60),
  kind: z.enum(['flow', 'layer']),
  color: hexColor,
  defaultOn: z.boolean(),
});

const scene3dPlanSchema = z.object({
  title: z.string().min(1).max(120),
  domain: z.string().min(1).max(60),
  summary: z.string().min(1).max(320),
  cameraPosition: finiteVec3.optional(),
  nodes: z.array(nodeSchema).min(1).max(24),
  flows: z.array(flowSchema).max(12),
  toggles: z.array(toggleSchema).max(10),
});

function assertUniqueIds(items: readonly { readonly id: string }[], label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw badRequestError(`Duplicate 3D ${label} identifier detected.`);
    }
    seen.add(item.id);
  }
}

export function validateScene3dPlan(raw: unknown): Scene3dPlan {
  const normalized = normalizeRawScene3dPlan(raw);
  const parsed = scene3dPlanSchema.safeParse(normalized);
  if (!parsed.success) {
    throw badRequestError('Generated 3D scene plan failed schema validation.');
  }
  const plan = parsed.data;
  assertUniqueIds(plan.nodes, 'node');
  assertUniqueIds(plan.flows, 'flow');
  assertUniqueIds(plan.toggles, 'toggle');
  return plan;
}

export function parseAndValidateScene3d(rawJson: string): Scene3dPlan {
  let decoded: unknown;
  try {
    decoded = JSON.parse(rawJson);
  } catch {
    throw badRequestError('Generated 3D scene output was not valid JSON.');
  }
  return validateScene3dPlan(decoded);
}
