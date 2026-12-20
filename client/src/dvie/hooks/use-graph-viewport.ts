import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import type { GraphViewBox } from '../utils/dag-types';

const MIN_SCALE = 0.35;
const MAX_SCALE = 3.0;

function clampZoom(base: GraphViewBox, current: GraphViewBox, factor: number): GraphViewBox {
  const nextW = Math.min(
    base.width / MIN_SCALE,
    Math.max(base.width / MAX_SCALE, current.width * factor),
  );
  const nextH = (nextW / base.width) * base.height;
  const cx = current.x + current.width / 2;
  const cy = current.y + current.height / 2;
  return { x: cx - nextW / 2, y: cy - nextH / 2, width: nextW, height: nextH };
}

export function useGraphViewport(baseViewBox: GraphViewBox) {
  const { x, y, width, height } = baseViewBox;
  const base = useMemo(() => ({ x, y, width, height }), [x, y, width, height]);
  const [viewBox, setViewBox] = useState<GraphViewBox>(base);
  const dragRef = useRef<{ x: number; y: number; vb: GraphViewBox } | null>(null);

  useEffect(() => {
    setViewBox(base);
  }, [base]);

  const zoomIn = useCallback(() => setViewBox((cur) => clampZoom(base, cur, 0.8)), [base]);
  const zoomOut = useCallback(() => setViewBox((cur) => clampZoom(base, cur, 1.25)), [base]);
  const fitToView = useCallback(() => setViewBox(base), [base]);
  const reset = useCallback(() => setViewBox(base), [base]);

  const onPointerDown = useCallback(
    (e: PointerEvent<SVGSVGElement>) => {
      if (e.button !== 0) return;
      if ((e.target as Element | null)?.closest('[data-dvie-node="true"]')) return;
      dragRef.current = { x: e.clientX, y: e.clientY, vb: viewBox };
    },
    [viewBox],
  );

  const onPointerMove = useCallback((e: PointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dx = ((e.clientX - drag.x) / rect.width) * drag.vb.width;
    const dy = ((e.clientY - drag.y) / rect.height) * drag.vb.height;
    setViewBox({ ...drag.vb, x: drag.vb.x - dx, y: drag.vb.y - dy });
  }, []);

  const onPointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  const onWheel = useCallback(
    (e: WheelEvent<SVGSVGElement>) => {
      e.preventDefault();
      setViewBox((cur) => clampZoom(base, cur, e.deltaY < 0 ? 0.9 : 1.1));
    },
    [base],
  );

  const zoomPercent = Math.round((base.width / Math.max(1, viewBox.width)) * 100);
  const viewBoxAttr = `${viewBox.x.toFixed(1)} ${viewBox.y.toFixed(1)} ${viewBox.width.toFixed(1)} ${viewBox.height.toFixed(1)}`;

  return {
    viewBox,
    viewBoxAttr,
    zoomPercent,
    zoomIn,
    zoomOut,
    fitToView,
    reset,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onWheel,
  };
}
