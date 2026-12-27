import type { Scene3dPlan } from '@gemini-clone/shared';
import * as THREE from 'three';
import { buildFlowRuntimes, stepFlowRuntimes } from './scene3d-flows';
import { createNodeMesh, disposeObjectTree } from './scene3d-geometry';
import { buildLabelSprites } from './scene3d-labels';
import { createNodePicker, type Scene3dNodeEntry } from './scene3d-raycast';
import {
  addSceneLightingAndGrid,
  createCameraAndControls,
  createWebglRenderer,
} from './scene3d-setup';
import { isFlowVisible, isNodeVisible, type ToggleStateMap } from './scene3d-visibility';

export interface Scene3dController {
  applyVisibility(toggles: ToggleStateMap, showLabels: boolean): void;
  setWireframe(wireframe: boolean): void;
  setAutoRotate(enabled: boolean): void;
  step(deltaSec: number, isPlaying: boolean, flowSpeed: number): void;
  resize(width: number, height: number): void;
  resetCamera(): void;
  pickNodeAt(clientX: number, clientY: number): string | null;
  dispose(): void;
}

export function buildScene3dController(
  container: HTMLElement,
  plan: Scene3dPlan,
  wireframe: boolean,
): Scene3dController | null {
  const renderer = createWebglRenderer(container);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  addSceneLightingAndGrid(scene);
  const aspect = Math.max(container.clientWidth, 300) / Math.max(container.clientHeight, 260);
  const { camera, controls, initialPos } = createCameraAndControls(
    plan,
    aspect,
    renderer.domElement,
  );

  const nodeEntries: Scene3dNodeEntry[] = plan.nodes.map((node) => {
    const mesh = createNodeMesh(node, wireframe);
    scene.add(mesh);
    return { node, mesh };
  });
  const labelMap = buildLabelSprites(plan.nodes);
  for (const sprite of labelMap.values()) scene.add(sprite);
  const flowRuntimes = buildFlowRuntimes(plan.flows);
  for (const rt of flowRuntimes) scene.add(rt.group);
  const pickNodeAt = createNodePicker(renderer.domElement, camera, nodeEntries);

  return {
    applyVisibility(toggles, showLabels) {
      for (const entry of nodeEntries) {
        const visible = isNodeVisible(entry.node, toggles);
        entry.mesh.visible = visible;
        const sprite = labelMap.get(entry.node.id);
        if (sprite) sprite.visible = visible && showLabels;
      }
      for (const rt of flowRuntimes) rt.group.visible = isFlowVisible(rt.flow, toggles);
    },
    setWireframe(enabled) {
      for (const { mesh } of nodeEntries) {
        (mesh.material as THREE.MeshStandardMaterial).wireframe = enabled;
      }
    },
    setAutoRotate(enabled) {
      controls.autoRotate = enabled;
    },
    step(deltaSec, isPlaying, flowSpeed) {
      if (isPlaying) stepFlowRuntimes(flowRuntimes, deltaSec, flowSpeed);
      controls.update();
      renderer.render(scene, camera);
    },
    resize(width, height) {
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    },
    resetCamera() {
      camera.position.copy(initialPos);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    pickNodeAt,
    dispose() {
      controls.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
