import { useState } from 'react';
import { useChatStream } from './use-chat-stream';
import { useConversations } from './use-conversations';
import { useModels } from './use-models';
import { usePendingFiles } from './use-pending-files';
import { useTheme } from './use-theme';

export function useAppState() {
  const { theme, toggleTheme } = useTheme();
  const conv = useConversations();
  const files = usePendingFiles();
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

  const activeError =
    chat.error ??
    (files.fileError
      ? { message: files.fileError, retryable: false }
      : conv.error
        ? { message: conv.error, retryable: false }
        : null);

  const selectThread = (id: string | null) => {
    conv.setActiveId(id);
    files.clearFiles();
    setSidebarOpen(false);
  };

  const submitPrompt = (text: string, attached: readonly File[] = []) => {
    const fileCopy = [...attached];
    files.clearFiles();
    void chat.sendMessage(text, fileCopy);
  };

  const dismissError = () => {
    chat.clearError();
    conv.clearError();
    files.clearFileError();
  };

  return {
    theme,
    toggleTheme,
    conv,
    files,
    models,
    chat,
    activeConv,
    activeError,
    sidebarOpen,
    setSidebarOpen,
    selectThread,
    submitPrompt,
    dismissError,
  };
}
