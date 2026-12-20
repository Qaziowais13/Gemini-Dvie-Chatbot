import { VISUAL_KINDS, VISUAL_SOURCE_TYPES, type VisualPlan } from '@gemini-clone/shared';
import { z } from 'zod';
import { isAllowedAssetKey } from './asset-resolver.js';
import { checkVisualPlanIntegrity } from './visual-plan-integrity.js';
import { normalizeRawVisualPlan } from './visual-plan-normalizer.js';

const levelNumSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

const safeAssetKeySchema = z.string().trim().min(1).max(32).refine(isAllowedAssetKey, {
  message: 'Unsupported visual asset key.',
});

const visualNodeSchema = z.object({
  id: z.string().trim().min(1).max(48),
  label: z.string().trim().min(1).max(80),
  level: levelNumSchema,
  category: z.string().trim().min(1).max(40),
  summary: z.string().trim().min(1).max(240),
  details: z.string().trim().max(500).optional(),
  parentId: z.string().trim().min(1).max(48).optional(),
  assetKey: safeAssetKeySchema.optional(),
});

const visualEdgeSchema = z.object({
  id: z.string().trim().min(1).max(48),
  from: z.string().trim().min(1).max(48),
  to: z.string().trim().min(1).max(48),
  label: z.string().trim().max(60).optional(),
  kind: z.string().trim().max(32).optional(),
});

const hierarchyLevelSchema = z.object({
  level: levelNumSchema,
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(200),
  nodeIds: z.array(z.string().trim().min(1).max(48)).min(1).max(24),
});

const visualAssetSchema = z.object({
  id: z.string().trim().min(1).max(48),
  label: z.string().trim().min(1).max(80),
  iconKey: safeAssetKeySchema,
  caption: z.string().trim().min(1).max(160),
  relatedNodeId: z.string().trim().min(1).max(48).optional(),
});

const kindValues = VISUAL_KINDS as [
  (typeof VISUAL_KINDS)[number],
  ...(typeof VISUAL_KINDS)[number][],
];
const sourceValues = VISUAL_SOURCE_TYPES as [
  (typeof VISUAL_SOURCE_TYPES)[number],
  ...(typeof VISUAL_SOURCE_TYPES)[number][],
];

export const visualPlanSchema = z
  .object({
    kind: z.enum(kindValues),
    title: z.string().trim().min(1).max(120),
    summary: z.string().trim().min(1).max(320),
    sourceType: z.enum(sourceValues),
    nodes: z.array(visualNodeSchema).min(1).max(24),
    edges: z.array(visualEdgeSchema).max(40),
    levels: z.array(hierarchyLevelSchema).min(1).max(5),
    assets: z.array(visualAssetSchema).max(12),
  })
  .superRefine(checkVisualPlanIntegrity);

export function validateVisualPlan(input: unknown): VisualPlan {
  return visualPlanSchema.parse(input);
}

export function parseAndValidateVisualPlan(rawJson: string): VisualPlan {
  const parsed: unknown = JSON.parse(rawJson);
  return validateVisualPlan(normalizeRawVisualPlan(parsed));
}
