import { useMemo, useState } from 'react';
import { deriveAssistantState } from '../dvie/hooks/dvie-state-helpers';
import { useDvieState } from '../dvie/hooks/use-dvie-state';
import { useChatStream } from './use-chat-stream';
import { useConversations } from './use-conversations';
import { useModels } from './use-models';
import { usePendingFiles } from './use-pending-files';
import { useTheme } from './use-theme';

export function useAppState() {
  const { theme, toggleTheme } = useTheme();
  const conv = useConversations();
  const files = usePendingFiles();
  const dvie = useDvieState(conv.activeId);
  const activeConv = conv.conversations.find((c) => c.id === conv.activeId) ?? null;
  const models = useModels({
    activeConversation: activeConv,
    onPersistModel: conv.updateModel,
  });
  const dvieCallbacks = useMemo(
    () => ({
      mode: dvie.dvieMode,
      onVisualStatus: dvie.handleVisualStatus,
      onVisualPlan: dvie.handleVisualPlan,
    }),
    [dvie.dvieMode, dvie.handleVisualPlan, dvie.handleVisualStatus],
  );
  const chat = useChatStream({
    activeId: conv.activeId,
    selectedModelId: models.selectedModelId,
    ensureConversation: conv.createNew,
    onConversationTouched: conv.bump,
    dvie: dvieCallbacks,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeError =
    chat.error ??
    (files.fileError
      ? { message: files.fileError, retryable: false }
      : conv.error
        ? { message: conv.error, retryable: false }
        : null);

  const lastMsg = chat.messages[chat.messages.length - 1];
  const hasReceivedDelta =
    chat.isStreaming &&
    lastMsg?.role === 'model' &&
    (lastMsg.content.length > 0 || Boolean(lastMsg.thinking));
  const assistantState = deriveAssistantState({
    isStreaming: chat.isStreaming,
    hasError: Boolean(activeError),
    hasReceivedDelta,
    visualStage: dvie.visualStage,
    hasMessages: chat.messages.length > 0,
  });

  const selectThread = (id: string | null) => {
    conv.setActiveId(id);
    files.clearFiles();
    if (id === null) dvie.clearForNewChat();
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
    dvie,
    assistantState,
    activeConv,
    activeError,
    sidebarOpen,
    setSidebarOpen,
    selectThread,
    submitPrompt,
    dismissError,
  };
}
