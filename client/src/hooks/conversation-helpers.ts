import type { Conversation } from '@gemini-clone/shared';

export function sortByRecent(items: readonly Conversation[]): Conversation[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getErrMsg(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function replaceConversation(
  items: readonly Conversation[],
  updated: Conversation,
): Conversation[] {
  return sortByRecent(items.map((c) => (c.id === updated.id ? updated : c)));
}

export function touchConversation(
  items: readonly Conversation[],
  id: string,
  title?: string,
): Conversation[] {
  const now = new Date().toISOString();
  return sortByRecent(
    items.map((c) => (c.id === id ? { ...c, updatedAt: now, title: title ?? c.title } : c)),
  );
}
