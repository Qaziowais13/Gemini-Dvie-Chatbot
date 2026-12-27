import type { VerifiedModelId } from './models.js';

export const PRIMITIVE_KINDS = [
  'sphere',
  'box',
  'cylinder',
  'cone',
  'torus',
  'capsule',
  'ring',
  'plane',
] as const;

export type PrimitiveKind = (typeof PRIMITIVE_KINDS)[number];

export type Vec3 = readonly [number, number, number];

export type Scene3dToggleKind = 'flow' | 'layer';

export interface Scene3dNode {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly primitive: PrimitiveKind;
  readonly position: Vec3;
  readonly scale: Vec3;
  readonly rotation?: Vec3;
  readonly color: string;
  readonly opacity?: number;
  readonly layerId: string;
  readonly summary: string;
  readonly details?: string;
}

export interface Scene3dFlow {
  readonly id: string;
  readonly label: string;
  readonly points: readonly Vec3[];
  readonly particleColor: string;
  readonly tubeColor?: string;
  readonly speed: number;
  readonly particleCount?: number;
  readonly bidirectional?: boolean;
  readonly toggleId: string;
}

export interface Scene3dToggle {
  readonly id: string;
  readonly label: string;
  readonly kind: Scene3dToggleKind;
  readonly color: string;
  readonly defaultOn: boolean;
}

export interface Scene3dPlan {
  readonly title: string;
  readonly domain: string;
  readonly summary: string;
  readonly cameraPosition?: Vec3;
  readonly nodes: readonly Scene3dNode[];
  readonly flows: readonly Scene3dFlow[];
  readonly toggles: readonly Scene3dToggle[];
}

export interface SavedMessageVisual3d {
  readonly messageId: string;
  readonly domain: string;
  readonly title: string;
  readonly scene: Scene3dPlan;
  readonly createdAt: string;
}

export interface GenerateScene3dRequest {
  readonly force?: boolean;
  readonly modelId?: VerifiedModelId;
}

export interface GenerateScene3dResponse {
  readonly visual3d: SavedMessageVisual3d;
  readonly cached: boolean;
}

export interface ConversationVisuals3dResponse {
  readonly visuals3d: readonly SavedMessageVisual3d[];
}
