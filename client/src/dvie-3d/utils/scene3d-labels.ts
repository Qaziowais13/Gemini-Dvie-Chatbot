import type { Scene3dNode } from '@gemini-clone/shared';
import * as THREE from 'three';

export function createLabelSprite(text: string): THREE.Sprite | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  ctx.beginPath();
  ctx.roundRect(6, 10, 244, 44, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const trimmed = text.length > 18 ? `${text.slice(0, 17)}…` : text;
  ctx.fillText(trimmed, 128, 33);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.1, 0.52, 1);
  return sprite;
}

export function buildLabelSprites(nodes: readonly Scene3dNode[]): Map<string, THREE.Sprite> {
  const map = new Map<string, THREE.Sprite>();
  for (const node of nodes) {
    const sprite = createLabelSprite(node.label);
    if (!sprite) continue;
    const yOffset = Math.max(0.75, node.scale[1] * 0.72) + 0.32;
    sprite.position.set(node.position[0], node.position[1] + yOffset, node.position[2]);
    map.set(node.id, sprite);
  }
  return map;
}
