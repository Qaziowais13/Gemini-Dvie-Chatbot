import type { Scene3dNode } from '@gemini-clone/shared';
import { AlertCircle } from 'lucide-react';

export interface Scene3dFallbackProps {
  readonly nodes: readonly Scene3dNode[];
  readonly onSelectNode: (nodeId: string) => void;
}

export function Scene3dFallback({ nodes, onSelectNode }: Scene3dFallbackProps) {
  return (
    <div className="dvie-3d-fallback" role="status">
      <AlertCircle size={18} aria-hidden="true" />
      <p className="dvie-3d-fallback__text">
        WebGL 3D rendering is unavailable in this environment. Select any component below to inspect
        its details.
      </p>
      <div className="dvie-3d-fallback__nodes">
        {nodes.map((node) => (
          <button
            key={node.id}
            type="button"
            className="dvie-3d-pill"
            onClick={() => onSelectNode(node.id)}
          >
            <span className="dvie-3d-pill__dot" style={{ backgroundColor: node.color }} />
            <span>{node.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
