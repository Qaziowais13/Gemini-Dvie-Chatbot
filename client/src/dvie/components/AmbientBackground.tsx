import { useActiveInterfacePrefs } from '../hooks/use-interface-prefs';
import type { InterfacePrefs } from '../utils/interface-prefs';

export interface AmbientBackgroundProps {
  readonly prefs?: InterfacePrefs;
}

export function AmbientBackground({ prefs }: AmbientBackgroundProps) {
  const active = useActiveInterfacePrefs();
  const effective = prefs ?? active;
  const reduced = effective.motion === 'reduced';
  const showDecor = !reduced && effective.bgStyle !== 'none';
  const subtleClass = !effective.subtleMotion ? ' dvie-ambient--static' : '';

  return (
    <div
      className={`dvie-ambient dvie-ambient--${effective.bgStyle}${subtleClass}`}
      data-bg-style={effective.bgStyle}
      data-motion={effective.motion}
      aria-hidden="true"
    >
      {showDecor && effective.bgStyle === 'gradient' ? (
        <div className="dvie-ambient__gradient" />
      ) : null}
      {showDecor && effective.bgStyle === 'aurora' ? (
        <div className="dvie-ambient__aurora" />
      ) : null}
      {showDecor && effective.bgStyle === 'grid' ? <div className="dvie-ambient__grid" /> : null}
      {showDecor && (effective.bgStyle === 'particles' || effective.showParticles) ? (
        <div className="dvie-ambient__particles" />
      ) : null}
      {showDecor && effective.showFloatingShapes ? (
        <div className="dvie-ambient__shapes">
          <span className="dvie-shape dvie-shape--a" />
          <span className="dvie-shape dvie-shape--b" />
          <span className="dvie-shape dvie-shape--c" />
        </div>
      ) : null}
    </div>
  );
}
