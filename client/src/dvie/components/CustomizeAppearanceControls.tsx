import type { AccentPreset, BgStyle, InterfacePrefs } from '../utils/interface-prefs';

const ACCENT_OPTIONS: readonly {
  readonly id: AccentPreset;
  readonly label: string;
  readonly swatch: string;
}[] = [
  { id: 'gemini-blue', label: 'Gemini Blue', swatch: '#1a73e8' },
  { id: 'aurora-violet', label: 'Aurora Violet', swatch: '#7c3aed' },
  { id: 'cyber-cyan', label: 'Cyber Cyan', swatch: '#0891b2' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
];

const BG_OPTIONS: readonly { readonly id: BgStyle; readonly label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'gradient', label: 'Gradient' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'particles', label: 'Particles' },
  { id: 'grid', label: 'Grid' },
];

export interface CustomizeAppearanceControlsProps {
  readonly prefs: InterfacePrefs;
  readonly onChange: (patch: Partial<InterfacePrefs>) => void;
}

export function CustomizeAppearanceControls({ prefs, onChange }: CustomizeAppearanceControlsProps) {
  return (
    <>
      <div className="dvie-cust-group">
        <span className="dvie-cust-label">Accent Color</span>
        <div className="dvie-swatch-row" role="group" aria-label="Accent color preset">
          {ACCENT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`dvie-swatch-btn${prefs.accent === opt.id ? ' dvie-swatch-btn--active' : ''}`}
              aria-pressed={prefs.accent === opt.id}
              onClick={() => onChange({ accent: opt.id })}
            >
              <span
                className="dvie-swatch-dot"
                style={{ backgroundColor: opt.swatch }}
                aria-hidden="true"
              />
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="dvie-cust-group">
        <span className="dvie-cust-label">Animated Background</span>
        <div className="dvie-pill-row" role="group" aria-label="Animated background style">
          {BG_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`dvie-pill-btn${prefs.bgStyle === opt.id ? ' dvie-pill-btn--active' : ''}`}
              aria-pressed={prefs.bgStyle === opt.id}
              onClick={() => onChange({ bgStyle: opt.id })}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
