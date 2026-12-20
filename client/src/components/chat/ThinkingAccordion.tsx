import { ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import { useState } from 'react';

export interface ThinkingAccordionProps {
  readonly thinking?: string | null;
  readonly isStreaming?: boolean;
  readonly hasContent?: boolean;
}

export function ThinkingAccordion({
  thinking,
  isStreaming = false,
  hasContent = false,
}: ThinkingAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!thinking || thinking.trim().length === 0) {
    return null;
  }

  const label = isStreaming && !hasContent ? 'Thinking...' : 'Thought process';

  return (
    <div className="thinking-accordion">
      <button
        type="button"
        className="thinking-accordion__toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Sparkles size={14} className="thinking-accordion__spark" aria-hidden="true" />
        <span>{label}</span>
        {isOpen ? (
          <ChevronDown size={15} aria-hidden="true" />
        ) : (
          <ChevronRight size={15} aria-hidden="true" />
        )}
      </button>
      {isOpen ? <div className="thinking-accordion__body">{thinking}</div> : null}
    </div>
  );
}
