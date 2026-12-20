import { AlertCircle, RotateCcw, X } from 'lucide-react';

export interface ErrorBannerProps {
  readonly message: string;
  readonly retryable?: boolean;
  readonly onRetry?: () => void;
  readonly onDismiss: () => void;
}

export function ErrorBanner({ message, retryable = false, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner__body">
        <AlertCircle size={18} className="error-banner__icon" aria-hidden="true" />
        <span className="error-banner__text">{message}</span>
      </div>
      <div className="error-banner__actions">
        {retryable && onRetry ? (
          <button type="button" className="btn-secondary error-banner__retry" onClick={onRetry}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        ) : null}
        <button
          type="button"
          className="icon-btn"
          onClick={onDismiss}
          aria-label="Dismiss error"
          title="Dismiss error"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
