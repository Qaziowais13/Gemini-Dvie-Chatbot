import type { PrimitiveKind, Scene3dNode } from '@gemini-clone/shared';
import * as THREE from 'three';

export function createPrimitiveGeometry(kind: PrimitiveKind): THREE.BufferGeometry {
  switch (kind) {
    case 'sphere':
      return new THREE.SphereGeometry(0.65, 28, 20);
    case 'box':
      return new THREE.BoxGeometry(1.1, 1.1, 1.1);
    case 'cylinder':
      return new THREE.CylinderGeometry(0.5, 0.5, 1.25, 24);
    case 'cone':
      return new THREE.ConeGeometry(0.6, 1.3, 24);
    case 'torus':
      return new THREE.TorusGeometry(0.65, 0.22, 16, 36);
    case 'capsule':
      return new THREE.CapsuleGeometry(0.42, 0.7, 10, 20);
    case 'ring':
      return new THREE.TorusGeometry(0.75, 0.1, 12, 36);
    case 'plane':
      return new THREE.PlaneGeometry(1.6, 1.6);
  }
}

export function createNodeMesh(node: Scene3dNode, wireframe: boolean): THREE.Mesh {
  const geometry = createPrimitiveGeometry(node.primitive);
  const opacity = node.opacity ?? 0.94;
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(node.color),
    emissive: new THREE.Color(node.color),
    emissiveIntensity: 0.22,
    metalness: 0.25,
    roughness: 0.35,
    transparent: opacity < 1,
    opacity,
    wireframe,
    side: node.primitive === 'plane' ? THREE.DoubleSide : THREE.FrontSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(node.position[0], node.position[1], node.position[2]);
  mesh.scale.set(node.scale[0], node.scale[1], node.scale[2]);
  if (node.rotation) {
    mesh.rotation.set(node.rotation[0], node.rotation[1], node.rotation[2]);
  }
  mesh.userData = { nodeId: node.id, layerId: node.layerId };
  return mesh;
}

function disposeMaterial(mat: THREE.Material): void {
  const record = mat as THREE.MeshStandardMaterial & { map?: THREE.Texture | null };
  if (record.map) {
    record.map.dispose();
  }
  mat.dispose();
}

export function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach(disposeMaterial);
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}
