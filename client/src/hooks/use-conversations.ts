import type { Conversation } from '@gemini-clone/shared';
import { useCallback, useEffect, useState } from 'react';
import {
  createConversation,
  deleteConversation,
  listConversations,
  updateConversation,
} from '../services/conversation-api';

function sortByRecent(items: readonly Conversation[]): Conversation[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function getErrMsg(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listConversations()
      .then((items) => {
        if (!active) return;
        setConversations(sortByRecent(items));
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(getErrMsg(err, 'Failed to load conversations.'));
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const createNew = useCallback(async (): Promise<Conversation> => {
    setError(null);
    const created = await createConversation();
    setConversations((prev) => sortByRecent([created, ...prev]));
    setActiveId(created.id);
    return created;
  }, []);

  const rename = useCallback(async (id: string, title: string): Promise<void> => {
    setError(null);
    try {
      const updated = await updateConversation(id, { title });
      setConversations((prev) => sortByRecent(prev.map((c) => (c.id === id ? updated : c))));
    } catch (err) {
      setError(getErrMsg(err, 'Failed to rename conversation.'));
    }
  }, []);

  const remove = useCallback(async (id: string): Promise<void> => {
    setError(null);
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      setActiveId((prev) => (prev === id ? null : prev));
    } catch (err) {
      setError(getErrMsg(err, 'Failed to delete conversation.'));
    }
  }, []);

  const bump = useCallback((id: string, title?: string): void => {
    const now = new Date().toISOString();
    setConversations((prev) =>
      sortByRecent(
        prev.map((c) => (c.id === id ? { ...c, updatedAt: now, title: title ?? c.title } : c)),
      ),
    );
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    conversations,
    activeId,
    isLoading,
    error,
    setActiveId,
    createNew,
    rename,
    remove,
    bump,
    clearError,
  };
}
