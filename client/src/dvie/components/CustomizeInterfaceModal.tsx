import { Palette, RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import type { InterfacePrefs } from '../utils/interface-prefs';
import { CustomizeControls } from './CustomizeControls';

export interface CustomizeInterfaceModalProps {
  readonly open: boolean;
  readonly prefs: InterfacePrefs;
  readonly onChange: (patch: Partial<InterfacePrefs>) => void;
  readonly onApply: () => void;
  readonly onCancel: () => void;
  readonly onReset: () => void;
}

export function CustomizeInterfaceModal({
  open,
  prefs,
  onChange,
  onApply,
  onCancel,
  onReset,
}: CustomizeInterfaceModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop dvie-cust-backdrop" onClick={onCancel}>
      <div
        className="modal-card dvie-cust-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dvie-customize-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dvie-cust-header">
          <div className="dvie-cust-header__title-row">
            <Palette size={17} className="dvie-panel-header__icon" aria-hidden="true" />
            <h2 id="dvie-customize-title" className="dvie-cust-title">
              Customize Interface
            </h2>
          </div>
          <button
            type="button"
            className="dvie-icon-btn"
            onClick={onCancel}
            aria-label="Close customize modal"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
        <p className="dvie-cust-note">
          Live preview active — presentation only, zero impact on AI responses.
        </p>

        <CustomizeControls prefs={prefs} onChange={onChange} />

        <div className="dvie-cust-footer">
          <button type="button" className="btn-secondary dvie-reset-btn" onClick={onReset}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset to Default</span>
          </button>
          <div className="dvie-cust-footer__right">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className="btn-primary" onClick={onApply}>
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
