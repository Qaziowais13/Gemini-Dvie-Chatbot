import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { Message, MessageRole } from '@gemini-clone/shared';
import type { CreateMessageInput, IMessageRepo, UpdateMessageInput } from './interfaces.js';
import { mapMessageRow } from './row-mappers.js';

const COLS =
  'id, conversation_id, role, content, thinking, status, model_id, prompt_tokens, output_tokens, error_code, turn_index, created_at';

const INSERT_SQL = `INSERT INTO messages (${COLS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const UPDATE_SQL =
  'UPDATE messages SET content = ?, status = ?, prompt_tokens = ?, output_tokens = ?, error_code = ? WHERE id = ?';

export class MessageRepo implements IMessageRepo {
  private readonly db: DatabaseSync;

  public constructor(db: DatabaseSync) {
    this.db = db;
  }

  public create(input: CreateMessageInput): Message {
    const msg: Message = {
      id: input.id ?? randomUUID(),
      conversationId: input.conversationId,
      role: input.role,
      content: input.content,
      thinking: input.thinking ?? null,
      status: input.status ?? 'complete',
      modelId: input.modelId ?? null,
      promptTokens: input.promptTokens ?? null,
      outputTokens: input.outputTokens ?? null,
      errorCode: input.errorCode ?? null,
      turnIndex: input.turnIndex,
      createdAt: input.createdAt ?? new Date().toISOString(),
      attachments: [],
    };
    this.db
      .prepare(INSERT_SQL)
      .run(
        msg.id,
        msg.conversationId,
        msg.role,
        msg.content,
        msg.thinking ?? null,
        msg.status,
        msg.modelId,
        msg.promptTokens,
        msg.outputTokens,
        msg.errorCode,
        msg.turnIndex,
        msg.createdAt,
      );
    return msg;
  }

  public listByConversation(conversationId: string): Message[] {
    const sql = `SELECT ${COLS} FROM messages WHERE conversation_id = ? ORDER BY turn_index ASC, created_at ASC`;
    return this.db.prepare(sql).all(conversationId).map(mapMessageRow);
  }

  public listRecentContext(conversationId: string, limit = 20): Message[] {
    const sql = `SELECT ${COLS} FROM messages WHERE conversation_id = ? AND status != 'error' ORDER BY turn_index DESC, created_at DESC LIMIT ?`;
    return this.db.prepare(sql).all(conversationId, limit).map(mapMessageRow).reverse();
  }

  public updateContentAndStatus(id: string, input: UpdateMessageInput): Message | null {
    const res = this.db
      .prepare(UPDATE_SQL)
      .run(
        input.content,
        input.status,
        input.promptTokens ?? null,
        input.outputTokens ?? null,
        input.errorCode ?? null,
        id,
      );
    if (Number(res.changes) === 0) return null;
    const row = this.db.prepare(`SELECT ${COLS} FROM messages WHERE id = ?`).get(id);
    return row ? mapMessageRow(row) : null;
  }

  public findLatestByRole(conversationId: string, role: MessageRole): Message | null {
    const sql = `SELECT ${COLS} FROM messages WHERE conversation_id = ? AND role = ? ORDER BY turn_index DESC, created_at DESC LIMIT 1`;
    const row = this.db.prepare(sql).get(conversationId, role);
    return row ? mapMessageRow(row) : null;
  }

  public deleteById(id: string): boolean {
    const res = this.db.prepare('DELETE FROM messages WHERE id = ?').run(id);
    return Number(res.changes) > 0;
  }
}
