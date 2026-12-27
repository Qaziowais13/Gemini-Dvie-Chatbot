import { lazy, Suspense } from 'react';
import type { Scene3dState } from '../hooks/scene3d-state-types';
import { Scene3dNodeCard } from './Scene3dNodeCard';
import { Scene3dStatusView } from './Scene3dStatusView';
import { Scene3dToggleBar } from './Scene3dToggleBar';

const LazyScene3dCanvas = lazy(() =>
  import('./Scene3dCanvas').then((mod) => ({ default: mod.Scene3dCanvas })),
);

export interface Scene3dWorkspaceProps {
  readonly scene3d: Scene3dState;
  readonly targetMessageId: string | null;
}

export function Scene3dWorkspace({ scene3d, targetMessageId }: Scene3dWorkspaceProps) {
  const { activeScene, isGenerating, error } = scene3d;
  const effectiveMsgId = scene3d.activeMessageId ?? targetMessageId;
  const selectedNode =
    activeScene?.nodes.find((node) => node.id === scene3d.selectedNodeId) ?? null;

  return (
    <div className="dvie-3d-workspace">
      <Scene3dStatusView
        hasScene={Boolean(activeScene)}
        isGenerating={isGenerating}
        error={error}
        targetMessageId={effectiveMsgId}
        onGenerate={(msgId, force) => void scene3d.generateForMessage(msgId, force)}
      />
      {activeScene ? (
        <>
          <div className="dvie-3d-meta">
            <div className="dvie-3d-meta__row">
              <h3 className="dvie-3d-meta__title">{activeScene.title}</h3>
              <span className="dvie-3d-domain">{activeScene.domain}</span>
            </div>
            <p className="dvie-3d-meta__summary">{activeScene.summary}</p>
          </div>
          <Scene3dToggleBar
            toggles={activeScene.toggles}
            toggleState={scene3d.toggleState}
            isPlaying={scene3d.isPlaying}
            flowSpeed={scene3d.flowSpeed}
            showLabels={scene3d.showLabels}
            showWireframe={scene3d.showWireframe}
            autoRotate={scene3d.autoRotate}
            isGenerating={isGenerating}
            onToggle={scene3d.handleToggle}
            onTogglePlay={() => scene3d.setIsPlaying(!scene3d.isPlaying)}
            onChangeSpeed={scene3d.setFlowSpeed}
            onToggleLabels={() => scene3d.setShowLabels(!scene3d.showLabels)}
            onToggleWireframe={() => scene3d.setShowWireframe(!scene3d.showWireframe)}
            onToggleAutoRotate={() => scene3d.setAutoRotate(!scene3d.autoRotate)}
            onResetCamera={scene3d.triggerResetCamera}
            onRegenerate={() => {
              if (effectiveMsgId) void scene3d.generateForMessage(effectiveMsgId, true);
            }}
          />
          <Suspense fallback={<div className="dvie-stage-banner">Loading 3D engine...</div>}>
            <LazyScene3dCanvas
              plan={activeScene}
              toggleState={scene3d.toggleState}
              isPlaying={scene3d.isPlaying}
              flowSpeed={scene3d.flowSpeed}
              showLabels={scene3d.showLabels}
              showWireframe={scene3d.showWireframe}
              autoRotate={scene3d.autoRotate}
              resetSignal={scene3d.resetSignal}
              onSelectNode={scene3d.setSelectedNodeId}
            />
          </Suspense>
          {selectedNode ? (
            <Scene3dNodeCard node={selectedNode} onClose={() => scene3d.setSelectedNodeId(null)} />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
