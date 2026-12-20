import { FileText, Image as ImageIcon, X } from 'lucide-react';
import { formatBytes, type PendingAttachment } from '../../utils/file-guards';

export interface AttachmentChipsProps {
  readonly attachments: readonly PendingAttachment[];
  readonly disabled?: boolean;
  readonly onRemove: (id: string) => void;
}

export function AttachmentChips({ attachments, disabled = false, onRemove }: AttachmentChipsProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="att-chips" role="list" aria-label="Attached files">
      {attachments.map((item) => {
        const isPdf = item.file.type === 'application/pdf';
        return (
          <div key={item.id} className="att-chip" role="listitem">
            {item.previewUrl ? (
              <img src={item.previewUrl} alt={item.file.name} className="att-chip__thumb" />
            ) : (
              <div className="att-chip__badge" aria-hidden="true">
                {isPdf ? <FileText size={16} /> : <ImageIcon size={16} />}
              </div>
            )}
            <div className="att-chip__meta">
              <span className="att-chip__name" title={item.file.name}>
                {item.file.name}
              </span>
              <span className="att-chip__size">
                {isPdf ? 'PDF · ' : ''}
                {formatBytes(item.file.size)}
              </span>
            </div>
            <button
              type="button"
              className="att-chip__remove"
              disabled={disabled}
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.file.name}`}
              title="Remove attachment"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
