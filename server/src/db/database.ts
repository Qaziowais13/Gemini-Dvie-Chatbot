import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ensureVisualsTable } from '../dvie/dvie-schema.js';
import { ensureVisuals3dTable } from '../dvie-3d/dvie-3d-schema.js';
import { SCHEMA_SQL } from './schema.js';

function ensureThinkingColumn(db: DatabaseSync): void {
  const columns = db.prepare('PRAGMA table_info(messages)').all() as Array<{ name?: unknown }>;
  const hasThinking = columns.some((col) => col.name === 'thinking');
  if (!hasThinking) {
    db.exec('ALTER TABLE messages ADD COLUMN thinking TEXT;');
  }
}

export function openDatabase(dbPath: string): DatabaseSync {
  const isMemory = dbPath === ':memory:';
  if (!isMemory) {
    mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec(SCHEMA_SQL);
  ensureThinkingColumn(db);
  ensureVisualsTable(db);
  ensureVisuals3dTable(db);
  return db;
}
