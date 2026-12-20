import { EmptyWelcome } from './components/chat/EmptyWelcome';
import { MessageList } from './components/chat/MessageList';
import { ErrorBanner } from './components/common/ErrorBanner';
import { PromptComposer } from './components/composer/PromptComposer';
import { AppShell } from './components/layout/AppShell';
import { ModelSelector } from './components/layout/ModelSelector';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { useAppState } from './hooks/use-app-state';

export function App() {
  const state = useAppState();
  const { conv, models, chat, activeConv, activeError } = state;

  return (
    <AppShell
      sidebarOpen={state.sidebarOpen}
      onCloseSidebar={() => state.setSidebarOpen(false)}
      sidebar={
        <Sidebar
          conversations={conv.conversations}
          activeId={conv.activeId}
          isLoading={conv.isLoading}
          onNewChat={() => state.selectThread(null)}
          onSelect={(id) => state.selectThread(id)}
          onRename={conv.rename}
          onDelete={conv.remove}
          onCloseMobile={() => state.setSidebarOpen(false)}
        />
      }
      topBar={
        <TopBar
          activeTitle={activeConv?.title ?? null}
          theme={state.theme}
          onToggleTheme={state.toggleTheme}
          onToggleSidebar={() => state.setSidebarOpen((o) => !o)}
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
            onDismiss={state.dismissError}
          />
        ) : null
      }
      main={
        chat.messages.length === 0 ? (
          <EmptyWelcome onSelectPrompt={(t) => void chat.sendMessage(t)} />
        ) : (
          <MessageList
            messages={chat.messages}
            isStreaming={chat.isStreaming}
            onRegenerate={() => void chat.regenerate()}
          />
        )
      }
      composer={
        <PromptComposer
          value={chat.draft}
          isStreaming={chat.isStreaming}
          attachments={state.files.attachments}
          onChange={chat.setDraft}
          onAddFiles={state.files.addFiles}
          onRemoveFile={state.files.removeFile}
          onSubmit={state.submitPrompt}
          onStop={chat.stopStreaming}
        />
      }
    />
  );
}
