import type { DatabaseSync } from 'node:sqlite';
import type { SavedMessageVisual3d, Scene3dPlan } from '@gemini-clone/shared';
import type { IVisual3dRepo } from './visual-3d-interfaces.js';

interface Visual3dRow {
  readonly message_id: string;
  readonly domain: string;
  readonly title: string;
  readonly payload_json: string;
  readonly created_at: string;
}

const SELECT_COLS = 'mv.message_id, mv.domain, mv.title, mv.payload_json, mv.created_at';

function mapRow(row: Visual3dRow): SavedMessageVisual3d | null {
  try {
    const scene = JSON.parse(row.payload_json) as Scene3dPlan;
    return {
      messageId: row.message_id,
      domain: row.domain,
      title: row.title,
      scene,
      createdAt: row.created_at,
    };
  } catch {
    return null;
  }
}

export class Visual3dRepo implements IVisual3dRepo {
  private readonly db: DatabaseSync;

  public constructor(db: DatabaseSync) {
    this.db = db;
  }

  public save(messageId: string, scene: Scene3dPlan): SavedMessageVisual3d {
    const createdAt = new Date().toISOString();
    const payload = JSON.stringify(scene);
    this.db
      .prepare(
        `INSERT INTO message_visuals_3d (message_id, domain, title, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(message_id) DO UPDATE SET
           domain = excluded.domain,
           title = excluded.title,
           payload_json = excluded.payload_json,
           created_at = excluded.created_at`,
      )
      .run(messageId, scene.domain, scene.title, payload, createdAt);

    return { messageId, domain: scene.domain, title: scene.title, scene, createdAt };
  }

  public findByMessageId(messageId: string): SavedMessageVisual3d | null {
    const row = this.db
      .prepare(`SELECT ${SELECT_COLS} FROM message_visuals_3d mv WHERE mv.message_id = ?`)
      .get(messageId) as Visual3dRow | undefined;
    return row ? mapRow(row) : null;
  }

  public listByConversationId(conversationId: string): SavedMessageVisual3d[] {
    const rows = this.db
      .prepare(
        `SELECT ${SELECT_COLS}
         FROM message_visuals_3d mv
         INNER JOIN messages m ON m.id = mv.message_id
         WHERE m.conversation_id = ?
         ORDER BY m.turn_index ASC, mv.created_at ASC`,
      )
      .all(conversationId) as unknown as Visual3dRow[];

    const result: SavedMessageVisual3d[] = [];
    for (const row of rows) {
      const mapped = mapRow(row);
      if (mapped) result.push(mapped);
    }
    return result;
  }
}
