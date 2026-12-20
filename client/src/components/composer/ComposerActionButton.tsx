import { ArrowUp, Paperclip, Square } from 'lucide-react';

export interface AttachButtonProps {
  readonly disabled: boolean;
  readonly onClick: () => void;
}

export function AttachButton({ disabled, onClick }: AttachButtonProps) {
  return (
    <button
      type="button"
      className="icon-btn"
      disabled={disabled}
      onClick={onClick}
      aria-label="Attach files"
      title="Attach PNG, JPEG, WebP, or PDF (max 3)"
    >
      <Paperclip size={18} aria-hidden="true" />
    </button>
  );
}

export interface ComposerActionButtonProps {
  readonly isStreaming: boolean;
  readonly canSend: boolean;
  readonly onStop: () => void;
}

export function ComposerActionButton({ isStreaming, canSend, onStop }: ComposerActionButtonProps) {
  if (isStreaming) {
    return (
      <button
        type="button"
        className="composer__btn composer__btn--stop"
        onClick={onStop}
        aria-label="Stop generating"
        title="Stop generating"
      >
        <Square size={16} aria-hidden="true" />
      </button>
    );
  }
  return (
    <button
      type="submit"
      className="composer__btn composer__btn--send"
      disabled={!canSend}
      aria-label="Send message"
      title="Send message"
    >
      <ArrowUp size={18} aria-hidden="true" />
    </button>
  );
}
