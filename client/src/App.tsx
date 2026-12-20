import { useState } from 'react';
import { EmptyWelcome } from './components/chat/EmptyWelcome';
import { MessageList } from './components/chat/MessageList';
import { ErrorBanner } from './components/common/ErrorBanner';
import { PromptComposer } from './components/composer/PromptComposer';
import { AppShell } from './components/layout/AppShell';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { useChatStream } from './hooks/use-chat-stream';
import { useConversations } from './hooks/use-conversations';
import { useTheme } from './hooks/use-theme';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const conv = useConversations();
  const chat = useChatStream({
    activeId: conv.activeId,
    ensureConversation: conv.createNew,
    onConversationTouched: conv.bump,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeConv = conv.conversations.find((c) => c.id === conv.activeId) ?? null;
  const activeError = chat.error ?? (conv.error ? { message: conv.error, retryable: false } : null);

  const selectThread = (id: string | null) => {
    conv.setActiveId(id);
    setSidebarOpen(false);
  };

  return (
    <AppShell
      sidebarOpen={sidebarOpen}
      onCloseSidebar={() => setSidebarOpen(false)}
      sidebar={
        <Sidebar
          conversations={conv.conversations}
          activeId={conv.activeId}
          isLoading={conv.isLoading}
          onNewChat={() => selectThread(null)}
          onSelect={(id) => selectThread(id)}
          onRename={conv.rename}
          onDelete={conv.remove}
          onCloseMobile={() => setSidebarOpen(false)}
        />
      }
      topBar={
        <TopBar
          activeTitle={activeConv?.title ?? null}
          theme={theme}
          onToggleTheme={toggleTheme}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
        />
      }
      errorBanner={
        activeError ? (
          <ErrorBanner
            message={activeError.message}
            retryable={activeError.retryable}
            onRetry={chat.error ? chat.retry : undefined}
            onDismiss={() => {
              chat.clearError();
              conv.clearError();
            }}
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
          onChange={chat.setDraft}
          onSubmit={(t) => void chat.sendMessage(t)}
          onStop={chat.stopStreaming}
        />
      }
    />
  );
}
