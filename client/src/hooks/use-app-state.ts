import { useMemo, useState } from 'react';
import { useScene3dState } from '../dvie-3d/hooks/use-scene3d-state';
import { deriveAssistantState } from '../dvie/hooks/dvie-state-helpers';
import { useDvieState } from '../dvie/hooks/use-dvie-state';
import {
  deriveActiveError,
  findLatestModelMessageId,
  hasModelStreamDelta,
} from './app-state-helpers';
import { useChatStream } from './use-chat-stream';
import { useConversations } from './use-conversations';
import { useModels } from './use-models';
import { usePendingFiles } from './use-pending-files';
import { useTheme } from './use-theme';

export function useAppState() {
  const { theme, toggleTheme } = useTheme();
  const conv = useConversations();
  const files = usePendingFiles();
  const dvieBase = useDvieState(conv.activeId);
  const activeConv = conv.conversations.find((c) => c.id === conv.activeId) ?? null;
  const models = useModels({ activeConversation: activeConv, onPersistModel: conv.updateModel });
  const scene3d = useScene3dState({
    activeConversationId: conv.activeId,
    selectedModelId: models.selectedModelId,
  });
  const dvieCallbacks = useMemo(
    () => ({
      mode: dvieBase.dvieMode,
      onVisualStatus: dvieBase.handleVisualStatus,
      onVisualPlan: dvieBase.handleVisualPlan,
    }),
    [dvieBase.dvieMode, dvieBase.handleVisualPlan, dvieBase.handleVisualStatus],
  );
  const chat = useChatStream({
    activeId: conv.activeId,
    selectedModelId: models.selectedModelId,
    ensureConversation: conv.createNew,
    onConversationTouched: conv.bump,
    dvie: dvieCallbacks,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeError = deriveActiveError(chat.error, files.fileError, conv.error);
  const latestAssistantMessageId = findLatestModelMessageId(chat.messages);
  const assistantState = deriveAssistantState({
    isStreaming: chat.isStreaming,
    hasError: Boolean(activeError),
    hasReceivedDelta: hasModelStreamDelta(chat.messages, chat.isStreaming),
    visualStage: dvieBase.visualStage,
    hasMessages: chat.messages.length > 0,
  });

  const dvie = { ...dvieBase, scene3d, latestAssistantMessageId };

  const selectThread = (id: string | null) => {
    conv.setActiveId(id);
    files.clearFiles();
    if (id === null) {
      dvieBase.clearForNewChat();
      scene3d.clearForNewChat();
    }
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
