import { ArrowUp, Square } from 'lucide-react';
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';

export interface PromptComposerProps {
  readonly value: string;
  readonly isStreaming: boolean;
  readonly onChange: (next: string) => void;
  readonly onSubmit: (text: string) => void;
  readonly onStop: () => void;
}

export function PromptComposer({
  value,
  isStreaming,
  onChange,
  onSubmit,
  onStop,
}: PromptComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const canSend = value.trim().length > 0 && !isStreaming;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const triggerSubmit = () => {
    if (!canSend) return;
    onSubmit(value);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    triggerSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      triggerSubmit();
    }
  };

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="composer__pill">
        <textarea
          ref={textareaRef}
          className="composer__textarea"
          rows={1}
          value={value}
          placeholder="Ask Gemini..."
          aria-label="Prompt input"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        {isStreaming ? (
          <button
            type="button"
            className="composer__btn composer__btn--stop"
            onClick={onStop}
            aria-label="Stop generating"
            title="Stop generating"
          >
            <Square size={16} aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="composer__btn composer__btn--send"
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
          >
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="composer__hint">Enter to send · Shift+Enter for new line</p>
    </form>
  );
}
