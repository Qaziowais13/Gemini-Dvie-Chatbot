import type { AnimSpeed, InterfacePrefs, MotionMode } from '../utils/interface-prefs';
import { CustomizeAppearanceControls } from './CustomizeAppearanceControls';

const SPEED_OPTIONS: readonly { readonly id: AnimSpeed; readonly label: string }[] = [
  { id: 'slow', label: 'Slow' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
];

const MOTION_OPTIONS: readonly { readonly id: MotionMode; readonly label: string }[] = [
  { id: 'full', label: 'Full' },
  { id: 'subtle', label: 'Subtle' },
  { id: 'reduced', label: 'Reduced' },
];

type BoolPrefKey = 'showParticles' | 'showFloatingShapes' | 'subtleMotion';
const EFFECT_TOGGLES: readonly { readonly key: BoolPrefKey; readonly label: string }[] = [
  { key: 'showParticles', label: 'Ambient particles' },
  { key: 'showFloatingShapes', label: 'Floating geometric accents' },
  { key: 'subtleMotion', label: 'Subtle ambient motion' },
];

export interface CustomizeControlsProps {
  readonly prefs: InterfacePrefs;
  readonly onChange: (patch: Partial<InterfacePrefs>) => void;
}

export function CustomizeControls({ prefs, onChange }: CustomizeControlsProps) {
  return (
    <div className="dvie-cust-controls">
      <CustomizeAppearanceControls prefs={prefs} onChange={onChange} />

      <div className="dvie-cust-group">
        <label className="dvie-cust-label" htmlFor="dvie-intensity-slider">
          Background Intensity ({Math.round(prefs.intensity * 100)}%)
        </label>
        <input
          id="dvie-intensity-slider"
          type="range"
          min={0.2}
          max={1}
          step={0.1}
          value={prefs.intensity}
          onChange={(e) => onChange({ intensity: Number(e.target.value) })}
        />
      </div>

      <div className="dvie-cust-row">
        <div className="dvie-cust-group">
          <span className="dvie-cust-label">Animation Speed</span>
          <div className="dvie-pill-row" role="group" aria-label="Animation speed">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`dvie-pill-btn${prefs.speed === opt.id ? ' dvie-pill-btn--active' : ''}`}
                aria-pressed={prefs.speed === opt.id}
                onClick={() => onChange({ speed: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="dvie-cust-group">
          <span className="dvie-cust-label">Reduced Motion</span>
          <div className="dvie-pill-row" role="group" aria-label="Motion accessibility mode">
            {MOTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`dvie-pill-btn${prefs.motion === opt.id ? ' dvie-pill-btn--active' : ''}`}
                aria-pressed={prefs.motion === opt.id}
                onClick={() => onChange({ motion: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="dvie-cust-checks">
        {EFFECT_TOGGLES.map((item) => (
          <label key={item.key} className="dvie-check-item">
            <input
              type="checkbox"
              checked={prefs[item.key]}
              onChange={(e) => onChange({ [item.key]: e.target.checked })}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
