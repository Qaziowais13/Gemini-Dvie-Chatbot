import { useEffect, useRef, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import {
  extractPastedImages,
  MAX_FILES_PER_MESSAGE,
  type PendingAttachment,
} from '../../utils/file-guards';
import { AttachmentChips } from './AttachmentChips';
import { AttachButton, ComposerActionButton } from './ComposerActionButton';
import { FileDropzone } from './FileDropzone';

export interface PromptComposerProps {
  readonly value: string;
  readonly isStreaming: boolean;
  readonly attachments?: readonly PendingAttachment[];
  readonly onChange: (next: string) => void;
  readonly onAddFiles?: (files: readonly File[]) => void;
  readonly onRemoveFile?: (id: string) => void;
  readonly onSubmit: (text: string, files?: readonly File[]) => void;
  readonly onStop: () => void;
}

export function PromptComposer(props: PromptComposerProps) {
  const { value, isStreaming, attachments = [], onChange, onAddFiles, onRemoveFile } = props;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canSend = (value.trim().length > 0 || attachments.length > 0) && !isStreaming;
  const attachDisabled = isStreaming || attachments.length >= MAX_FILES_PER_MESSAGE;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const triggerSubmit = () => {
    if (!canSend) return;
    if (attachments.length > 0) {
      props.onSubmit(
        value,
        attachments.map((a) => a.file),
      );
      return;
    }
    props.onSubmit(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      triggerSubmit();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onAddFiles || attachDisabled) return;
    const pasted = extractPastedImages(event.clipboardData?.items);
    if (pasted.length > 0) onAddFiles(pasted);
  };

  return (
    <form
      className="composer"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        triggerSubmit();
      }}
    >
      <FileDropzone
        inputRef={fileInputRef}
        disabled={attachDisabled}
        onFilesAdded={(f) => onAddFiles?.(f)}
      >
        <AttachmentChips
          attachments={attachments}
          disabled={isStreaming}
          onRemove={(id) => onRemoveFile?.(id)}
        />
        <div className="composer__pill">
          <AttachButton disabled={attachDisabled} onClick={() => fileInputRef.current?.click()} />
          <textarea
            ref={textareaRef}
            className="composer__textarea"
            rows={1}
            value={value}
            placeholder="Ask Gemini..."
            aria-label="Prompt input"
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
          />
          <ComposerActionButton isStreaming={isStreaming} canSend={canSend} onStop={props.onStop} />
        </div>
      </FileDropzone>
      <p className="composer__hint">Enter to send · Shift+Enter for new line · PNG/JPEG/WebP/PDF</p>
    </form>
  );
}
