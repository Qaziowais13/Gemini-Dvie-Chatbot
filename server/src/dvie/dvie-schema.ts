import type { DatabaseSync } from 'node:sqlite';

export const DVIE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS message_visuals (
  message_id TEXT PRIMARY KEY
    REFERENCES messages(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  source_type TEXT NOT NULL
    CHECK (source_type IN ('ai_generated', 'verified_self_arch', 'rule_fallback')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_message_visuals_created_at
  ON message_visuals(created_at ASC);
`;

export function ensureVisualsTable(db: DatabaseSync): void {
  db.exec(DVIE_SCHEMA_SQL);
}
