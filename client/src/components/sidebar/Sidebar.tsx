import type { Conversation } from '@gemini-clone/shared';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { ConversationItem } from './ConversationItem';

export interface SidebarProps {
  readonly conversations: readonly Conversation[];
  readonly activeId: string | null;
  readonly isLoading: boolean;
  readonly onNewChat: () => void;
  readonly onSelect: (id: string) => void;
  readonly onRename: (id: string, title: string) => Promise<void>;
  readonly onDelete: (id: string) => Promise<void>;
  readonly onCloseMobile: () => void;
}

export function Sidebar({
  conversations,
  activeId,
  isLoading,
  onNewChat,
  onSelect,
  onRename,
  onDelete,
  onCloseMobile,
}: SidebarProps) {
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const targetId = pendingDelete.id;
    setPendingDelete(null);
    void onDelete(targetId);
  };

  return (
    <div className="sidebar">
      <div className="sidebar__header">
        <button type="button" className="new-chat-btn" onClick={onNewChat}>
          <Plus size={18} aria-hidden="true" />
          <span>New chat</span>
        </button>
        <button
          type="button"
          className="icon-btn sidebar__close-btn"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="sidebar__section-label">Recent</div>
      <nav className="sidebar__list-wrap" aria-label="Recent conversations">
        {isLoading ? (
          <p className="sidebar__empty">Loading chats...</p>
        ) : conversations.length === 0 ? (
          <p className="sidebar__empty">No conversations yet</p>
        ) : (
          <ul className="sidebar__list">
            {conversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isActive={conversation.id === activeId}
                onSelect={onSelect}
                onRename={onRename}
                onRequestDelete={setPendingDelete}
              />
            ))}
          </ul>
        )}
      </nav>
      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Delete conversation?"
        description={`"${pendingDelete?.title ?? ''}" and all its messages will be deleted.`}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
