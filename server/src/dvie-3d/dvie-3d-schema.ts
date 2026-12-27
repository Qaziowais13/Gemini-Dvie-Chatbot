import type { DatabaseSync } from 'node:sqlite';

export const DVIE_3D_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS message_visuals_3d (
  message_id TEXT PRIMARY KEY
    REFERENCES messages(id) ON DELETE CASCADE,
  domain TEXT NOT NULL,
  title TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_message_visuals_3d_created_at
  ON message_visuals_3d(created_at ASC);
`;

export function ensureVisuals3dTable(db: DatabaseSync): void {
  db.exec(DVIE_3D_SCHEMA_SQL);
}
