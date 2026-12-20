import { useState } from 'react';
import { useChatStream } from './use-chat-stream';
import { useConversations } from './use-conversations';
import { useModels } from './use-models';
import { useTheme } from './use-theme';

export function useAppState() {
  const { theme, toggleTheme } = useTheme();
  const conv = useConversations();
  const activeConv = conv.conversations.find((c) => c.id === conv.activeId) ?? null;
  const models = useModels({
    activeConversation: activeConv,
    onPersistModel: conv.updateModel,
  });
  const chat = useChatStream({
    activeId: conv.activeId,
    selectedModelId: models.selectedModelId,
    ensureConversation: conv.createNew,
    onConversationTouched: conv.bump,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeError = chat.error ?? (conv.error ? { message: conv.error, retryable: false } : null);

  const selectThread = (id: string | null) => {
    conv.setActiveId(id);
    setSidebarOpen(false);
  };

  const dismissError = () => {
    chat.clearError();
    conv.clearError();
  };

  return {
    theme,
    toggleTheme,
    conv,
    models,
    chat,
    activeConv,
    activeError,
    sidebarOpen,
    setSidebarOpen,
    selectThread,
    dismissError,
  };
}
