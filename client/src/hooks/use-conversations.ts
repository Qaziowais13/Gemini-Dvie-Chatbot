import type { Conversation, VerifiedModelId } from '@gemini-clone/shared';
import { useCallback, useEffect, useState } from 'react';
import {
  createConversation,
  deleteConversation,
  listConversations,
  updateConversation,
} from '../services/conversation-api';
import {
  getErrMsg,
  replaceConversation,
  sortByRecent,
  touchConversation,
} from './conversation-helpers';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listConversations()
      .then((items) => active && setConversations(sortByRecent(items)))
      .catch((err: unknown) => active && setError(getErrMsg(err, 'Failed to load conversations.')))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const createNew = useCallback(async (modelId?: VerifiedModelId): Promise<Conversation> => {
    setError(null);
    const created = await createConversation(modelId ? { modelId } : {});
    setConversations((prev) => sortByRecent([created, ...prev]));
    setActiveId(created.id);
    return created;
  }, []);

  const patchConv = useCallback(
    async (id: string, input: { title?: string; modelId?: VerifiedModelId }, fallback: string) => {
      setError(null);
      try {
        const updated = await updateConversation(id, input);
        setConversations((prev) => replaceConversation(prev, updated));
      } catch (err) {
        setError(getErrMsg(err, fallback));
      }
    },
    [],
  );

  const rename = useCallback(
    (id: string, title: string) => patchConv(id, { title }, 'Failed to rename conversation.'),
    [patchConv],
  );

  const updateModel = useCallback(
    (id: string, modelId: VerifiedModelId) =>
      patchConv(id, { modelId }, 'Failed to update conversation model.'),
    [patchConv],
  );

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
    setConversations((prev) => touchConversation(prev, id, title));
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
    updateModel,
    remove,
    bump,
    clearError,
  };
}
