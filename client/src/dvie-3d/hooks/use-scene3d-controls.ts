import { useCallback, useState } from 'react';
import { prefersReducedMotionNow } from '../utils/scene3d-visibility';

export function useScene3dControls() {
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotionNow());
  const [flowSpeed, setFlowSpeed] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showWireframe, setShowWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotionNow());
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const triggerResetCamera = useCallback(() => setResetSignal((n) => n + 1), []);

  return {
    isPlaying,
    flowSpeed,
    showLabels,
    showWireframe,
    autoRotate,
    selectedNodeId,
    resetSignal,
    setIsPlaying,
    setFlowSpeed,
    setShowLabels,
    setShowWireframe,
    setAutoRotate,
    setSelectedNodeId,
    triggerResetCamera,
  };
}
