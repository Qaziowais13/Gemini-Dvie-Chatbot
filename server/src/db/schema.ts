export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'New chat'
    CHECK (length(trim(title)) BETWEEN 1 AND 120),
  model_id TEXT NOT NULL DEFAULT 'models/gemini-3.5-flash-lite'
    CHECK (model_id IN (
      'models/gemini-3.5-flash-lite',
      'models/gemini-3-flash-preview',
      'models/gemini-3.1-flash-lite'
    )),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL
    REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL
    CHECK (role IN ('user', 'model')),
  content TEXT NOT NULL,
  thinking TEXT,
  status TEXT NOT NULL DEFAULT 'complete'
    CHECK (status IN ('streaming', 'complete', 'completed', 'stopped', 'error')),
  model_id TEXT
    CHECK (model_id IS NULL OR model_id IN (
      'models/gemini-3.5-flash-lite',
      'models/gemini-3-flash-preview',
      'models/gemini-3.1-flash-lite'
    )),
  prompt_tokens INTEGER
    CHECK (prompt_tokens IS NULL OR prompt_tokens >= 0),
  output_tokens INTEGER
    CHECK (output_tokens IS NULL OR output_tokens >= 0),
  error_code TEXT,
  turn_index INTEGER NOT NULL
    CHECK (turn_index >= 0),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  message_id TEXT NOT NULL
    REFERENCES messages(id) ON DELETE CASCADE,
  original_name TEXT NOT NULL
    CHECK (length(trim(original_name)) BETWEEN 1 AND 255),
  stored_name TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL
    CHECK (mime_type IN (
      'image/png',
      'image/jpeg',
      'image/webp',
      'application/pdf'
    )),
  byte_size INTEGER NOT NULL
    CHECK (byte_size > 0 AND byte_size <= 10485760),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_conversations_updated_at
  ON conversations(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_conv_turn
  ON messages(conversation_id, turn_index ASC);

CREATE INDEX IF NOT EXISTS idx_messages_conv_status
  ON messages(conversation_id, status);

CREATE INDEX IF NOT EXISTS idx_attachments_message_id
  ON attachments(message_id);
`;
