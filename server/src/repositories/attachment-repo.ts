import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { Attachment } from '@gemini-clone/shared';
import type { CreateAttachmentInput, IAttachmentRepo } from './interfaces.js';
import { mapAttachmentRow } from './row-mappers.js';

export class AttachmentRepo implements IAttachmentRepo {
  private readonly db: DatabaseSync;

  public constructor(db: DatabaseSync) {
    this.db = db;
  }

  public create(input: CreateAttachmentInput): Attachment {
    const id = input.id ?? randomUUID();
    const createdAt = input.createdAt ?? new Date().toISOString();
    this.db
      .prepare(
        'INSERT INTO attachments (id, message_id, original_name, stored_name, mime_type, byte_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        id,
        input.messageId,
        input.originalName,
        input.storedName,
        input.mimeType,
        input.byteSize,
        createdAt,
      );
    return {
      id,
      messageId: input.messageId,
      originalName: input.originalName,
      mimeType: input.mimeType,
      byteSize: input.byteSize,
      createdAt,
    };
  }

  public listByMessageIds(messageIds: readonly string[]): Map<string, Attachment[]> {
    const grouped = new Map<string, Attachment[]>();
    if (messageIds.length === 0) return grouped;

    const placeholders = messageIds.map(() => '?').join(', ');
    const rows = this.db
      .prepare(
        `SELECT id, message_id, original_name, mime_type, byte_size, created_at FROM attachments WHERE message_id IN (${placeholders}) ORDER BY created_at ASC`,
      )
      .all(...messageIds);

    for (const row of rows) {
      const attachment = mapAttachmentRow(row);
      const list = grouped.get(attachment.messageId) ?? [];
      list.push(attachment);
      grouped.set(attachment.messageId, list);
    }
    return grouped;
  }

  public listStoredNamesByConversation(conversationId: string): string[] {
    const rows = this.db
      .prepare(
        'SELECT a.stored_name FROM attachments a INNER JOIN messages m ON m.id = a.message_id WHERE m.conversation_id = ? ORDER BY a.created_at ASC',
      )
      .all(conversationId);
    return rows
      .map((row) => row.stored_name)
      .filter((name): name is string => typeof name === 'string');
  }
}
