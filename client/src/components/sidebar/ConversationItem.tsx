import type { Conversation } from '@gemini-clone/shared';
import { MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';

export interface ConversationItemProps {
  readonly conversation: Conversation;
  readonly isActive: boolean;
  readonly onSelect: (id: string) => void;
  readonly onRename: (id: string, title: string) => Promise<void>;
  readonly onRequestDelete: (conversation: Conversation) => void;
}

export function ConversationItem(props: ConversationItemProps) {
  const { conversation, isActive, onSelect, onRename, onRequestDelete } = props;
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(conversation.title);

  const commitEdit = () => {
    const trimmed = draftTitle.trim().slice(0, 60);
    setIsEditing(false);
    if (trimmed && trimmed !== conversation.title) {
      void onRename(conversation.id, trimmed);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitEdit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <li className="conv-item conv-item--editing">
        <input
          className="conv-item__input"
          value={draftTitle}
          maxLength={60}
          autoFocus
          aria-label="Edit conversation title"
          onChange={(e) => setDraftTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={`conv-item${isActive ? ' conv-item--active' : ''}`}>
      <button
        type="button"
        className="conv-item__select"
        onClick={() => onSelect(conversation.id)}
        aria-current={isActive ? 'page' : undefined}
        title={conversation.title}
      >
        <MessageSquare size={15} className="conv-item__icon" aria-hidden="true" />
        <span className="conv-item__title">{conversation.title}</span>
      </button>
      <div className="conv-item__actions">
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={() => {
            setDraftTitle(conversation.title);
            setIsEditing(true);
          }}
          aria-label={`Rename ${conversation.title}`}
        >
          <Pencil size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={() => onRequestDelete(conversation)}
          aria-label={`Delete ${conversation.title}`}
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
