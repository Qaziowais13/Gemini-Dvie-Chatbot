import { EmptyWelcome } from './components/chat/EmptyWelcome';
import { MessageList } from './components/chat/MessageList';
import { ErrorBanner } from './components/common/ErrorBanner';
import { PromptComposer } from './components/composer/PromptComposer';
import { AppShell } from './components/layout/AppShell';
import { ModelSelector } from './components/layout/ModelSelector';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { DvieAppWorkspace } from './dvie/components/DvieAppWorkspace';
import { DvieTopBarActions } from './dvie/components/DvieTopBarActions';
import { useAppState } from './hooks/use-app-state';

export function App() {
  const s = useAppState();
  const { conv, models, chat, dvie, activeConv, activeError } = s;

  return (
    <AppShell
      sidebarOpen={s.sidebarOpen}
      onCloseSidebar={() => s.setSidebarOpen(false)}
      sidebar={
        <Sidebar
          conversations={conv.conversations}
          activeId={conv.activeId}
          isLoading={conv.isLoading}
          onNewChat={() => s.selectThread(null)}
          onSelect={s.selectThread}
          onRename={conv.rename}
          onDelete={conv.remove}
          onCloseMobile={() => s.setSidebarOpen(false)}
        />
      }
      topBar={
        <TopBar
          activeTitle={activeConv?.title ?? null}
          theme={s.theme}
          onToggleTheme={s.toggleTheme}
          onToggleSidebar={() => s.setSidebarOpen((o) => !o)}
          rightActions={
            <DvieTopBarActions
              assistantState={s.assistantState}
              visualStageLabel={dvie.visualStageLabel}
              panelOpen={dvie.panelOpen}
              onTogglePanel={() => dvie.setPanelOpen((o) => !o)}
            />
          }
          modelSelector={
            <ModelSelector
              models={models.models}
              selectedModelId={models.selectedModelId}
              disabled={chat.isStreaming}
              onSelect={models.selectModel}
            />
          }
        />
      }
      errorBanner={
        activeError ? (
          <ErrorBanner
            message={activeError.message}
            retryable={activeError.retryable}
            onRetry={chat.error ? chat.retry : undefined}
            onDismiss={s.dismissError}
          />
        ) : null
      }
      visualPanel={
        <DvieAppWorkspace
          dvie={dvie}
          chatMain={
            chat.messages.length === 0 ? (
              <EmptyWelcome onSelectPrompt={(t) => void chat.sendMessage(t)} />
            ) : (
              <MessageList
                messages={chat.messages}
                isStreaming={chat.isStreaming}
                visualMessageIds={dvie.visualMessageIds}
                activeVisualMessageId={dvie.activeMessageId}
                onRegenerate={() => void chat.regenerate()}
                onViewVisual={dvie.selectMessageVisual}
              />
            )
          }
          composer={
            <PromptComposer
              value={chat.draft}
              isStreaming={chat.isStreaming}
              attachments={s.files.attachments}
              onChange={chat.setDraft}
              onAddFiles={s.files.addFiles}
              onRemoveFile={s.files.removeFile}
              onSubmit={s.submitPrompt}
              onStop={chat.stopStreaming}
            />
          }
        />
      }
    />
  );
}
