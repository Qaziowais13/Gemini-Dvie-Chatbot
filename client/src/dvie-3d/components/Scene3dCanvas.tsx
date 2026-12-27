import type { Scene3dPlan } from '@gemini-clone/shared';
import { useEffect, useRef, useState } from 'react';
import { buildScene3dController, type Scene3dController } from '../utils/scene3d-scene-builder';
import type { ToggleStateMap } from '../utils/scene3d-visibility';
import { Scene3dFallback } from './Scene3dFallback';

export interface Scene3dCanvasProps {
  readonly plan: Scene3dPlan;
  readonly toggleState: ToggleStateMap;
  readonly isPlaying: boolean;
  readonly flowSpeed: number;
  readonly showLabels: boolean;
  readonly showWireframe: boolean;
  readonly autoRotate: boolean;
  readonly resetSignal: number;
  readonly onSelectNode: (nodeId: string | null) => void;
}

export function Scene3dCanvas(props: Scene3dCanvasProps) {
  const { plan, toggleState, showLabels, showWireframe, autoRotate, resetSignal, onSelectNode } =
    props;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<Scene3dController | null>(null);
  const loopRef = useRef({ isPlaying: props.isPlaying, flowSpeed: props.flowSpeed });
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  loopRef.current = { isPlaying: props.isPlaying, flowSpeed: props.flowSpeed };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ctrl = buildScene3dController(host, plan, false);
    if (!ctrl) {
      setWebglUnavailable(true);
      return;
    }
    setWebglUnavailable(false);
    ctrlRef.current = ctrl;

    let rafId = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      ctrl.step(
        Math.min((now - prev) / 1000, 0.1),
        loopRef.current.isPlaying,
        loopRef.current.flowSpeed,
      );
      prev = now;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => ctrl.resize(host.clientWidth, host.clientHeight))
        : null;
    ro?.observe(host);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      ctrl.dispose();
      ctrlRef.current = null;
    };
  }, [plan]);

  useEffect(() => {
    ctrlRef.current?.applyVisibility(toggleState, showLabels);
  }, [plan, toggleState, showLabels]);
  useEffect(() => {
    ctrlRef.current?.setWireframe(showWireframe);
  }, [plan, showWireframe]);
  useEffect(() => {
    ctrlRef.current?.setAutoRotate(autoRotate);
  }, [plan, autoRotate]);
  useEffect(() => {
    if (resetSignal > 0) ctrlRef.current?.resetCamera();
  }, [resetSignal]);

  if (webglUnavailable) return <Scene3dFallback nodes={plan.nodes} onSelectNode={onSelectNode} />;

  return (
    <div
      ref={hostRef}
      className="dvie-3d-stage"
      aria-label={`Interactive 3D scene: ${plan.title}`}
      onPointerDown={(e) => {
        dragRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const start = dragRef.current;
        dragRef.current = null;
        if (start && Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) < 6) {
          onSelectNode(ctrlRef.current?.pickNodeAt(e.clientX, e.clientY) ?? null);
        }
      }}
    />
  );
}
