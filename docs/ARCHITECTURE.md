# System Architecture Blueprint — Reconciled Release Architecture

**Status:** Implemented & Verified (`2.1`–`v1.2.0`) | **Stack:** Frozen Option A (Full-Stack TypeScript — `ADR-001`–`ADR-008`)  
**Reconciliation Note (`v1.2.0`):** Synchronized with `v1.0.0` core (`schema.ts`, `database.ts`, `gemini-request-builder.ts`, `F-09`), `v1.1.0`–`v1.1.1` DVIE 2D (`server/src/dvie/`, `client/src/dvie/`, `message_visuals`, `DEF-002`), and `v1.2.0` Domain-Agnostic 3D Runtime Visualizer (`server/src/dvie-3d/`, `client/src/dvie-3d/`, `message_visuals_3d`).

---

## 1. High-Level Layered Modular Monolith (`ADR-002`)

The system follows a strict **Layered Modular Monolith** with unidirectional downward dependencies and explicit port interfaces between orchestration and infrastructure:

```text
React + Vite SPA (Browser Client — Zero Secrets)
   │  REST JSON (/api/v1/*) + POST SSE (text/event-stream)
   ▼
Express / TypeScript Edge Middleware
   │  helmet, strict local CORS, express-rate-limit, JSON/multipart limits, Zod validation, req.on('close') abort hook
   ▼
Thin Controllers (HTTP Transport Adapters — Zero SQL / Zero SDK Calls)
   │
   ▼
Orchestrator & Domain Services
   │  ChatOrchestrator, ConversationService, AttachmentService, TitleService, ModelRegistry, ErrorClassifier
   ├──► SQLite Repositories (Node.js v24 built-in node:sqlite DatabaseSync — Parameterized SQL only)
   ├──► Local Binary Store (server/uploads/ — UUID filenames, magic-byte verified, cascade disk cleanup)
   └──► IAiProvider Port ──► GeminiProvider Adapter (@google/genai, x-goog-api-key, part.thought filter, 30s timeout)
                                 │
                                 ▼
                         Gemini Developer API (v1beta Free Tier)
```

### Planned Module Boundaries (Deferred to Scaffolding — ≤100 Physical LOC per `.ts`/`.tsx` File)
- **`client/src/`**: React components (`PascalCase.tsx`), hooks, API/SSE client, sanitized Markdown renderer, theme state.
- **`server/src/middleware/`**: `helmet`, CORS, `express-rate-limit`, multipart/upload guards, Zod validators, centralized error middleware.
- **`server/src/controllers/`**: Thin route handlers for `/api/v1` endpoints.
- **`server/src/services/`**: `ChatOrchestrator`, `ConversationService`, `AttachmentService`, `TitleService`, `ModelRegistry`, `ErrorClassifier`.
- **`server/src/repositories/`**: `node:sqlite` (`DatabaseSync`) connection bootstrap, migrations, and parameterized repositories.
- **`server/src/providers/`**: `IAiProvider` port interface and `GeminiProvider` implementation (`@google/genai`).
- **`shared/`**: Shared TypeScript DTOs, Zod schemas, error codes, and verified model metadata constants.

---

## 2. Approved SQLite Schema (`ADR-003` — `node:sqlite` `DatabaseSync`)

Database file resides in git-ignored `data/` (e.g., `data/gemini-clone.sqlite`) using Node.js v24's built-in `node:sqlite` (`DatabaseSync`) with zero native C++ build dependencies.

### Mandatory Startup Pragmas
```sql
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
```

### Normalized Tables, `CHECK` Constraints & Foreign Keys
```sql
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
```

> **Idempotent Migration (`server/src/db/database.ts`):** On startup, `openDatabase` inspects `PRAGMA table_info(messages)` and applies `ALTER TABLE messages ADD COLUMN thinking TEXT` only when upgrading an older local SQLite file.

### Approved Indexes
```sql
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at
  ON conversations(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_conv_turn
  ON messages(conversation_id, turn_index ASC);

CREATE INDEX IF NOT EXISTS idx_messages_conv_status
  ON messages(conversation_id, status);

CREATE INDEX IF NOT EXISTS idx_attachments_message_id
  ON attachments(message_id);
```

---

## 3. Binary Storage Boundary (`server/uploads/`)

- **Storage Root:** Git-ignored `server/uploads/` outside static web roots; never served directly as raw static HTML/JS.
- **File Naming:** Server generates `<uuid>.<safeExt>` (`png`, `jpg`, `webp`, `pdf`) mapped from verified MIME type; user-supplied `original_name` is stored only as display metadata (never used in filesystem paths).
- **Hard Limits:** Maximum **`10 MB` (`10,485,760` bytes) per file** and maximum **`3` files per message**.
- **Dual Verification (MIME + Magic Bytes):** Every uploaded buffer is validated against both declared MIME type and binary file signature before persisting:
  - `image/png`: `89 50 4E 47 0D 0A 1A 0A`
  - `image/jpeg`: `FF D8 FF`
  - `image/webp`: `52 49 46 46` (`RIFF`) at offset 0 and `57 45 42 50` (`WEBP`) at offset 8
  - `application/pdf`: `25 50 44 46 2D` (`%PDF-`)
- **Cascade Disk Cleanup:** Prior to `DELETE FROM conversations WHERE id = ?` (which triggers SQLite `ON DELETE CASCADE`), `ConversationService` queries all linked `attachments.stored_name` values, executes the DB delete transaction, and then unlinks each path-verified file inside `server/uploads/` (handling `ENOENT` safely and rolling back newly written files if request validation or DB writes fail mid-upload).

---

## 4. Context Assembly Cap & Provider Isolation (`ADR-005`)

- **Context Window Policy:** Before every generation or regenerate call, `ChatOrchestrator` / `RegenerateService` queries the **latest `20` turns** for the conversation where **`status != 'error'`** (`ORDER BY turn_index DESC LIMIT 20`, reversed to ascending `turn_index` order).
- **Multimodal Part Assembly:** Attachment bytes are read from `server/uploads/<stored_name>` via `LocalUploadStore.readFileBase64` and encoded in memory to base64 `inlineData` parts (`{ inlineData: { mimeType, data } }`) strictly within the server/provider boundary (`stored_name` is never returned to the client).
- **Strict Thought-Part Separation (`FR-12`, `F-09`):** `chunk-filter.ts` routes `part.thought === true` strictly into a separate `thinking` channel (`event: thinking` & `messages.thinking`) so internal thoughts never mix into visible answer Markdown (`event: delta` & `messages.content`). `thinkingConfig: { includeThoughts: true }` is enabled only for `models/gemini-3-flash-preview` when `maxOutputTokens` is unset or `≥256` (`DEF-001` fix).
- **Verified Free-Tier Allow-List:** Only empirically verified `HTTP 200` models are callable: `models/gemini-3.5-flash-lite` (default), `models/gemini-3-flash-preview`, and `models/gemini-3.1-flash-lite`. Deprecated (`models/gemini-2.5-flash`, `404`) and zero-quota Free-Tier models/tools (`models/gemini-3.1-pro`, `google_search`, `429`) are rejected at runtime with `400 VALIDATION_ERROR`.

---

## 5. Dynamic Visual Intelligence Engine (`DVIE` — `ADR-007`, `v1.1.0`)

DVIE extends the Layered Modular Monolith as an **isolated, strictly non-fatal subsystem** with **zero new npm packages** (`package-lock.json` unchanged):

- **Isolated SQLite Table (`server/src/dvie/dvie-schema.ts`, `visual-repo.ts`):** `ensureVisualsTable(db)` runs idempotently inside `openDatabase`, creating `message_visuals` (`message_id TEXT PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE`, `plan_json TEXT NOT NULL`, `source_type TEXT NOT NULL`, `created_at TEXT NOT NULL`). Conversation deletion cascades visual cleanup automatically; core `messages` and `conversations` repositories remain decoupled.
- **Optional Structured JSON Port (`IAiProvider.generateStructuredJson?`):** Implemented in `server/src/ai/gemini-json-runner.ts` using `@google/genai` `responseMimeType: 'application/json'` + `responseSchema`, reusing timeout/abort composition, `ErrorClassifier`, and the `MIN_THINKING_OUTPUT_TOKENS` guard.
- **Non-Fatal Post-Reply SSE Pipeline (`server/src/dvie/`):** Triggered by `maybeApplyVisuals` in `stream-turn-helpers.ts` right after assistant persistence and before terminal `done`:
  1. `visual-decision-engine.ts` skips greetings/trivial prompts (`0` extra AI calls) and routes self-architecture prompts to live filesystem-backed `repo-scanner.ts` + `self-arch-builder.ts` (`sourceType: 'verified_self_arch'`, `0` AI calls).
  2. Technical/workflow prompts call `VisualPlannerService` → strict Zod & graph-integrity validation (`visual-plan-validator.ts`, `visual-plan-integrity.ts`, `1..24` nodes, `0..40` edges, unique IDs, valid endpoints) → offline curated `asset-resolver.ts` (zero external URLs) → `VisualRepo.save()` → SSE `visual_status` + `visual_plan`.
  3. Any DVIE exception or schema failure is caught internally inside `DvieService`, emitting non-blocking `visual_status: 'unavailable'` so normal text chat never fails.
- **Zero-Dependency Client Subsystem (`client/src/dvie/`):**
  - Cycle-safe layered DAG SVG layout (`dag-depths.ts`, `dag-layout.ts`, `visual-graph-validator.ts`), pure SVG `viewBox` zoom/pan (`use-graph-viewport.ts`), `InteractiveGraphCanvas` + `NodeInspectorCard`, L1–L5 `HierarchyExplorer`, and offline `AssetCardsStrip`.
  - Dual-panel host (`DvieWorkspaceHost` / `VisualWorkspacePanel`), race-safe `useDvieState` + per-message `"View Visual"` revisit, genuine state-driven `AssistantStatusPill`, and orthogonal presentation-only `CustomizeInterfaceModal` + pure-CSS GPU `AmbientBackground` (`localStorage['gemini-clone-ui-prefs']`, respecting `data-motion="reduced"` and `prefers-reduced-motion`).

---

## 6. Domain-Agnostic 3D Runtime Visualizer (`DVIE 3D` — `ADR-008`, `v1.2.0`)

DVIE 3D adds an isolated, **on-demand** interactive 3D simulation pipeline alongside 2D DVIE without touching `message_visuals`, core chat streaming, or `client/src/App.tsx`:

- **Isolated SQLite Table (`server/src/dvie-3d/dvie-3d-schema.ts`, `visual-3d-repo.ts`):** `ensureVisuals3dTable(db)` runs idempotently inside `openDatabase`, creating `message_visuals_3d` (`message_id TEXT PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE`, `domain TEXT NOT NULL`, `title TEXT NOT NULL`, `payload_json TEXT NOT NULL`, `created_at TEXT NOT NULL`). Conversation or message deletion cascades 3D cleanup automatically via `PRAGMA foreign_keys = ON`.
- **Server Generation & Validation Pipeline (`server/src/dvie-3d/`):**
  - `scene3d-controller.ts` & `scene3d-service.ts` serve `GET /api/v1/conversations/:id/visuals-3d` and `chatLimiter`-protected `POST /api/v1/conversations/:id/messages/:messageId/visual-3d` (returns cached DB row unless `force: true`, otherwise pairs the preceding user prompt + assistant reply and calls `Scene3dPlannerService`).
  - `scene3d-schema.ts` defines the domain-agnostic Gemini `responseSchema`; `scene3d-primitives.ts` (`ensureReferencedToggles`) + `scene3d-normalizer.ts` + strict Zod `scene3d-validator.ts` sanitize colors/bounds, auto-register unlisted flow/layer toggle IDs, and enforce `1..28` nodes, `0..16` flows (`≥2` control points each), `0..16` toggles, and unique IDs.
  - `upstream-error-matcher.ts` maps `@google/genai` `503 Service Unavailable / UNAVAILABLE` responses cleanly to retryable `502 UPSTREAM_ERROR`.
- **Lazy-Loaded Client WebGL Engine (`client/src/dvie-3d/`):**
  - Uses vanilla `three@^0.188.0` code-split via `React.lazy` + Rollup `manualChunks` (`vendor-three`: `583.68 kB` raw / `144.60 kB` gzip; `Scene3dCanvas`: `7.37 kB` raw / `3.33 kB` gzip) so initial app JS remains `82.88 kB` (`24.87 kB` gzip).
  - Pure scene helpers (`scene3d-visibility.ts`, `scene3d-geometry.ts`, `scene3d-flows.ts`, `scene3d-labels.ts`, `scene3d-raycast.ts`, `scene3d-setup.ts`, `scene3d-scene-builder.ts`) render 8 `PrimitiveKind` shapes, `CatmullRomCurve3` curved tubes with glowing moving flow particles, canvas billboard labels, `OrbitControls`, and click-to-inspect raycasting with full GPU disposal on unmount.
  - `Scene3dWorkspace` mounts inside the **`3D`** tab (triggered by the **`3D View`** button beside **`App Architecture`** in `VisualPanelHeader`), renders dynamic `plan.toggles` pills + runtime controls (`Play/Pause`, `0.5x/1x/2x`, `Labels`, `Wireframe`, `Auto-Rotate`, `Reset View`, `Regenerate 3D`), respects reduced-motion preferences, and falls back gracefully (`Scene3dFallback`) when WebGL is unavailable.
