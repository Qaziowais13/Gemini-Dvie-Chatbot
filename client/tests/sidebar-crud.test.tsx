import '@testing-library/jest-dom/vitest';
import type { Conversation } from '@gemini-clone/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Sidebar } from '../src/components/sidebar/Sidebar';

const CONVS: readonly Conversation[] = [
  {
    id: 'conv-1',
    title: 'Architecture Notes',
    modelId: 'models/gemini-3.5-flash-lite',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T11:00:00.000Z',
  },
];

afterEach(cleanup);

describe('Sidebar CRUD interactions', () => {
  it('supports New chat, selecting a thread, and inline Rename via Enter/Escape', () => {
    const onNewChat = vi.fn();
    const onSelect = vi.fn();
    const onRename = vi.fn().mockResolvedValue(undefined);
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <Sidebar
        conversations={CONVS}
        activeId={null}
        isLoading={false}
        onNewChat={onNewChat}
        onSelect={onSelect}
        onRename={onRename}
        onDelete={onDelete}
        onCloseMobile={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'New chat' }));
    expect(onNewChat).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Architecture Notes' }));
    expect(onSelect).toHaveBeenCalledWith('conv-1');

    fireEvent.click(screen.getByRole('button', { name: 'Rename Architecture Notes' }));
    const editInput = screen.getByLabelText('Edit conversation title');
    fireEvent.change(editInput, { target: { value: 'Cancelled Title' } });
    fireEvent.keyDown(editInput, { key: 'Escape' });
    expect(onRename).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Rename Architecture Notes' }));
    const editInput2 = screen.getByLabelText('Edit conversation title');
    fireEvent.change(editInput2, { target: { value: 'Updated Architecture' } });
    fireEvent.keyDown(editInput2, { key: 'Enter' });
    expect(onRename).toHaveBeenCalledWith('conv-1', 'Updated Architecture');
  });

  it('opens ConfirmDialog on Delete and invokes onDelete only after confirmation', () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <Sidebar
        conversations={CONVS}
        activeId="conv-1"
        isLoading={false}
        onNewChat={vi.fn()}
        onSelect={vi.fn()}
        onRename={vi.fn().mockResolvedValue(undefined)}
        onDelete={onDelete}
        onCloseMobile={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete Architecture Notes' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Architecture Notes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith('conv-1');
  });
});
