import type { SavedMessageVisual, VisualPlan } from '@gemini-clone/shared';
import type { DatabaseSync, SQLOutputValue } from 'node:sqlite';
import type { IVisualRepo } from './visual-interfaces.js';

type SqlRow = Record<string, SQLOutputValue>;

const UPSERT_SQL = `
INSERT INTO message_visuals (message_id, kind, title, payload_json, source_type, created_at)
VALUES (?, ?, ?, ?, ?, ?)
ON CONFLICT(message_id) DO UPDATE SET
  kind = excluded.kind,
  title = excluded.title,
  payload_json = excluded.payload_json,
  source_type = excluded.source_type,
  created_at = excluded.created_at
`;

const SELECT_BY_MESSAGE_SQL =
  'SELECT message_id, payload_json, created_at FROM message_visuals WHERE message_id = ?';

const SELECT_BY_CONVERSATION_SQL = `
SELECT v.message_id, v.payload_json, v.created_at
FROM message_visuals v
INNER JOIN messages m ON m.id = v.message_id
WHERE m.conversation_id = ?
ORDER BY m.turn_index ASC, v.created_at ASC
`;

function mapVisualRow(row: SqlRow): SavedMessageVisual | null {
  if (
    typeof row.message_id !== 'string' ||
    typeof row.payload_json !== 'string' ||
    typeof row.created_at !== 'string'
  ) {
    return null;
  }
  try {
    const plan = JSON.parse(row.payload_json) as VisualPlan;
    return {
      messageId: row.message_id,
      plan,
      createdAt: row.created_at,
    };
  } catch {
    return null;
  }
}

export class VisualRepo implements IVisualRepo {
  private readonly db: DatabaseSync;

  public constructor(db: DatabaseSync) {
    this.db = db;
  }

  public save(
    messageId: string,
    plan: VisualPlan,
    createdAt = new Date().toISOString(),
  ): SavedMessageVisual {
    const payloadJson = JSON.stringify(plan);
    this.db
      .prepare(UPSERT_SQL)
      .run(messageId, plan.kind, plan.title, payloadJson, plan.sourceType, createdAt);
    return { messageId, plan, createdAt };
  }

  public findByMessageId(messageId: string): SavedMessageVisual | null {
    const row = this.db.prepare(SELECT_BY_MESSAGE_SQL).get(messageId) as SqlRow | undefined;
    return row ? mapVisualRow(row) : null;
  }

  public listByConversationId(conversationId: string): SavedMessageVisual[] {
    const rows = this.db.prepare(SELECT_BY_CONVERSATION_SQL).all(conversationId) as SqlRow[];
    return rows.map(mapVisualRow).filter((item): item is SavedMessageVisual => item !== null);
  }
}
