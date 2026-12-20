import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { AllowedMimeType, Attachment } from '@gemini-clone/shared';
import type {
  CreateAttachmentInput,
  IAttachmentRepo,
  StoredAttachmentRecord,
} from './interfaces.js';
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
      const att = mapAttachmentRow(row);
      const list = grouped.get(att.messageId) ?? [];
      list.push(att);
      grouped.set(att.messageId, list);
    }
    return grouped;
  }

  public listStoredByMessageIds(
    messageIds: readonly string[],
  ): Map<string, StoredAttachmentRecord[]> {
    const grouped = new Map<string, StoredAttachmentRecord[]>();
    if (messageIds.length === 0) return grouped;
    const placeholders = messageIds.map(() => '?').join(', ');
    const rows = this.db
      .prepare(
        `SELECT id, message_id, stored_name, mime_type FROM attachments WHERE message_id IN (${placeholders}) ORDER BY created_at ASC`,
      )
      .all(...messageIds);
    for (const row of rows) {
      const rec: StoredAttachmentRecord = {
        id: String(row.id),
        messageId: String(row.message_id),
        storedName: String(row.stored_name),
        mimeType: String(row.mime_type) as AllowedMimeType,
      };
      const list = grouped.get(rec.messageId) ?? [];
      list.push(rec);
      grouped.set(rec.messageId, list);
    }
    return grouped;
  }

  public listStoredNamesByConversation(conversationId: string): string[] {
    const rows = this.db
      .prepare(
        'SELECT a.stored_name FROM attachments a INNER JOIN messages m ON m.id = a.message_id WHERE m.conversation_id = ? ORDER BY a.created_at ASC',
      )
      .all(conversationId);
    return rows.map((r) => r.stored_name).filter((n): n is string => typeof n === 'string');
  }
}
