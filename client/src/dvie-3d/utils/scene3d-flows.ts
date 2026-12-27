import type { Scene3dFlow } from '@gemini-clone/shared';
import * as THREE from 'three';

export interface FlowRuntime {
  readonly flow: Scene3dFlow;
  readonly group: THREE.Group;
  readonly curve: THREE.CatmullRomCurve3;
  readonly particles: readonly THREE.Mesh[];
  readonly offsets: number[];
}

export function buildFlowRuntimes(flows: readonly Scene3dFlow[]): FlowRuntime[] {
  const runtimes: FlowRuntime[] = [];

  for (const flow of flows) {
    if (flow.points.length < 2) continue;
    const vectors = flow.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
    const curve = new THREE.CatmullRomCurve3(vectors);
    const group = new THREE.Group();

    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.055, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(flow.tubeColor ?? flow.particleColor),
      emissive: new THREE.Color(flow.tubeColor ?? flow.particleColor),
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.35,
      roughness: 0.4,
    });
    group.add(new THREE.Mesh(tubeGeo, tubeMat));

    const count = flow.particleCount ?? 6;
    const particleGeo = new THREE.SphereGeometry(0.11, 14, 12);
    const particleMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(flow.particleColor),
      emissive: new THREE.Color(flow.particleColor),
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });

    const particles: THREE.Mesh[] = [];
    const offsets: number[] = [];
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      const dot = new THREE.Mesh(particleGeo, particleMat);
      dot.position.copy(curve.getPointAt(t));
      group.add(dot);
      particles.push(dot);
      offsets.push(t);
    }

    runtimes.push({ flow, group, curve, particles, offsets });
  }

  return runtimes;
}

export function stepFlowRuntimes(
  runtimes: readonly FlowRuntime[],
  deltaSec: number,
  speedMult: number,
): void {
  for (const rt of runtimes) {
    if (!rt.group.visible) continue;
    const step = deltaSec * rt.flow.speed * speedMult * 0.22;
    for (let i = 0; i < rt.particles.length; i += 1) {
      const dir = rt.flow.bidirectional && i % 2 === 1 ? -1 : 1;
      const cur = rt.offsets[i] ?? 0;
      const next = (((cur + step * dir) % 1) + 1) % 1;
      rt.offsets[i] = next;
      const mesh = rt.particles[i];
      if (mesh) {
        mesh.position.copy(rt.curve.getPointAt(next));
      }
    }
  }
}
