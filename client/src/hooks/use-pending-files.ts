import { useCallback, useEffect, useRef, useState } from 'react';
import { validateSelectedFiles, type PendingAttachment } from '../utils/file-guards';

function revokePreview(url: string | null): void {
  if (url && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}

function createPreview(file: File): string | null {
  if (!file.type.startsWith('image/') || typeof URL.createObjectURL !== 'function') {
    return null;
  }
  return URL.createObjectURL(file);
}

export function usePendingFiles() {
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const latestRef = useRef<PendingAttachment[]>([]);
  latestRef.current = attachments;

  useEffect(() => {
    return () => {
      for (const item of latestRef.current) {
        revokePreview(item.previewUrl);
      }
    };
  }, []);

  const addFiles = useCallback((incoming: readonly File[]) => {
    if (incoming.length === 0) return;
    const { accepted, errors } = validateSelectedFiles(incoming, latestRef.current.length);
    setFileError(errors.length > 0 ? errors.join(' ') : null);
    if (accepted.length === 0) return;

    const nextItems: PendingAttachment[] = accepted.map((file, idx) => ({
      id: `att-${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: createPreview(file),
    }));
    setAttachments((prev) => [...prev, ...nextItems]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) revokePreview(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearFiles = useCallback(() => {
    for (const item of latestRef.current) {
      revokePreview(item.previewUrl);
    }
    setAttachments([]);
    setFileError(null);
  }, []);

  const clearFileError = useCallback(() => setFileError(null), []);

  return { attachments, fileError, addFiles, removeFile, clearFiles, clearFileError };
}
