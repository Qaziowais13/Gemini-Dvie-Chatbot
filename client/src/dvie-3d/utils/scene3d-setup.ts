import type { Scene3dPlan } from '@gemini-clone/shared';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createWebglRenderer(container: HTMLElement): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(container.clientWidth, 300), Math.max(container.clientHeight, 260));
    container.replaceChildren(renderer.domElement);
    return renderer;
  } catch {
    return null;
  }
}

export function addSceneLightingAndGrid(scene: THREE.Scene): void {
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
  keyLight.position.set(7, 11, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8ab4f8, 0.55);
  rimLight.position.set(-8, 5, -7);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(16, 16, 0x475569, 0x334155);
  grid.position.y = -3.2;
  const gridMat = grid.material as THREE.Material;
  gridMat.transparent = true;
  gridMat.opacity = 0.25;
  scene.add(grid);
}

export function createCameraAndControls(
  plan: Scene3dPlan,
  aspect: number,
  domElement: HTMLElement,
): { camera: THREE.PerspectiveCamera; controls: OrbitControls; initialPos: THREE.Vector3 } {
  const camera = new THREE.PerspectiveCamera(48, aspect, 0.1, 100);
  const cam = plan.cameraPosition ?? [0, 3.6, 10.5];
  const initialPos = new THREE.Vector3(cam[0], cam[1], cam[2]);
  camera.position.copy(initialPos);

  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.5;
  controls.maxDistance = 28;
  controls.autoRotateSpeed = 0.9;
  return { camera, controls, initialPos };
}
