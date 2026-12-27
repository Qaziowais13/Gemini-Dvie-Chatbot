import type { Scene3dNode } from '@gemini-clone/shared';
import * as THREE from 'three';

export interface Scene3dNodeEntry {
  readonly node: Scene3dNode;
  readonly mesh: THREE.Mesh;
}

export function createNodePicker(
  domElement: HTMLElement,
  camera: THREE.PerspectiveCamera,
  nodeEntries: readonly Scene3dNodeEntry[],
): (clientX: number, clientY: number) => string | null {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  return (clientX: number, clientY: number): string | null => {
    const rect = domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visibleMeshes = nodeEntries.filter((e) => e.mesh.visible).map((e) => e.mesh);
    const hit = raycaster.intersectObjects(visibleMeshes, false)[0];
    return typeof hit?.object.userData.nodeId === 'string' ? hit.object.userData.nodeId : null;
  };
}
