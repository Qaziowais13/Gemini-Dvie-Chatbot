import { Upload } from 'lucide-react';
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { FILE_ACCEPT_ATTR } from '../../utils/file-guards';

export interface FileDropzoneProps {
  readonly inputRef: RefObject<HTMLInputElement | null>;
  readonly disabled?: boolean;
  readonly onFilesAdded: (files: readonly File[]) => void;
  readonly children: ReactNode;
}

export function FileDropzone({
  inputRef,
  disabled = false,
  onFilesAdded,
  children,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const depthRef = useRef(0);

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (disabled) return;
    depthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depthRef.current = Math.max(0, depthRef.current - 1);
    if (depthRef.current === 0) setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depthRef.current = 0;
    setIsDragging(false);
    if (disabled) return;
    const dropped = Array.from(event.dataTransfer.files);
    if (dropped.length > 0) onFilesAdded(dropped);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length > 0) onFilesAdded(selected);
    event.target.value = '';
  };

  return (
    <div
      className={`file-dropzone${isDragging ? ' file-dropzone--active' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={FILE_ACCEPT_ATTR}
        className="file-dropzone__input"
        aria-label="Upload image or PDF files"
        disabled={disabled}
        onChange={handleInputChange}
      />
      {children}
      {isDragging ? (
        <div className="file-dropzone__overlay" aria-live="polite">
          <Upload size={18} aria-hidden="true" />
          <span>Drop PNG, JPEG, WebP, or PDF files (max 3, 10 MB each)</span>
        </div>
      ) : null}
    </div>
  );
}
