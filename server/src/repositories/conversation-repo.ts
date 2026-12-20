import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { Conversation } from '@gemini-clone/shared';
import type {
  CreateConversationInput,
  IConversationRepo,
  UpdateConversationInput,
} from './interfaces.js';
import { mapConversationRow } from './row-mappers.js';

const SELECT_COLS = 'id, title, model_id, created_at, updated_at';

export class ConversationRepo implements IConversationRepo {
  private readonly db: DatabaseSync;

  public constructor(db: DatabaseSync) {
    this.db = db;
  }

  public create(input: CreateConversationInput): Conversation {
    const id = input.id ?? randomUUID();
    const title = input.title ?? 'New chat';
    const now = input.now ?? new Date().toISOString();
    this.db
      .prepare(
        'INSERT INTO conversations (id, title, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      )
      .run(id, title, input.modelId, now, now);
    return { id, title, modelId: input.modelId, createdAt: now, updatedAt: now };
  }

  public list(limit = 50): Conversation[] {
    const rows = this.db
      .prepare(
        `SELECT ${SELECT_COLS} FROM conversations ORDER BY updated_at DESC, created_at DESC LIMIT ?`,
      )
      .all(limit);
    return rows.map(mapConversationRow);
  }

  public findById(id: string): Conversation | null {
    const row = this.db.prepare(`SELECT ${SELECT_COLS} FROM conversations WHERE id = ?`).get(id);
    return row ? mapConversationRow(row) : null;
  }

  public update(id: string, input: UpdateConversationInput): Conversation | null {
    const existing = this.findById(id);
    if (!existing) return null;

    const title = input.title ?? existing.title;
    const modelId = input.modelId ?? existing.modelId;
    const updatedAt = input.updatedAt ?? new Date().toISOString();
    this.db
      .prepare('UPDATE conversations SET title = ?, model_id = ?, updated_at = ? WHERE id = ?')
      .run(title, modelId, updatedAt, id);
    return { ...existing, title, modelId, updatedAt };
  }

  public touchUpdatedAt(id: string, timestamp = new Date().toISOString()): void {
    this.db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(timestamp, id);
  }

  public deleteById(id: string): boolean {
    const result = this.db.prepare('DELETE FROM conversations WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }
}
