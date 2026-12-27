import type { Scene3dToggle } from '@gemini-clone/shared';
import type { ToggleStateMap } from '../utils/scene3d-visibility';
import { Scene3dRuntimeActions, type Scene3dRuntimeActionsProps } from './Scene3dRuntimeActions';

export interface Scene3dToggleBarProps extends Scene3dRuntimeActionsProps {
  readonly toggles: readonly Scene3dToggle[];
  readonly toggleState: ToggleStateMap;
  readonly onToggle: (toggleId: string) => void;
}

export function Scene3dToggleBar({
  toggles,
  toggleState,
  onToggle,
  ...runtimeProps
}: Scene3dToggleBarProps) {
  return (
    <div className="dvie-3d-controls">
      {toggles.length > 0 ? (
        <div className="dvie-3d-toggles" role="group" aria-label="Dynamic 3D flows and layers">
          {toggles.map((toggle) => {
            const active = toggleState[toggle.id] ?? toggle.defaultOn;
            return (
              <button
                key={toggle.id}
                type="button"
                className={`dvie-3d-pill${active ? ' dvie-3d-pill--active' : ''}`}
                aria-pressed={active}
                onClick={() => onToggle(toggle.id)}
              >
                <span
                  className="dvie-3d-pill__dot"
                  style={{ backgroundColor: toggle.color }}
                  aria-hidden="true"
                />
                <span>{toggle.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <Scene3dRuntimeActions {...runtimeProps} />
    </div>
  );
}
