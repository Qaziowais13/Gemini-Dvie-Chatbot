import type { Message } from '@gemini-clone/shared';
import { FileText, Image as ImageIcon } from 'lucide-react';
import { formatBytes } from '../../utils/file-guards';

export interface UserBubbleProps {
  readonly message: Message;
}

export function UserBubble({ message }: UserBubbleProps) {
  return (
    <article className="message-row message-row--user" aria-label="User message">
      <div className="user-bubble">
        {message.attachments.length > 0 ? (
          <div className="msg-attachments" aria-label="Message attachments">
            {message.attachments.map((att) => (
              <span key={att.id} className="msg-attachment-pill" title={att.originalName}>
                {att.mimeType === 'application/pdf' ? (
                  <FileText size={13} aria-hidden="true" />
                ) : (
                  <ImageIcon size={13} aria-hidden="true" />
                )}
                <span className="msg-attachment-pill__name">{att.originalName}</span>
                <span>({formatBytes(att.byteSize)})</span>
              </span>
            ))}
          </div>
        ) : null}
        <div>{message.content}</div>
      </div>
    </article>
  );
}
