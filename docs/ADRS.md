# Architecture Decision Records (ADRs)

This log captures every binding architectural decision made across the project lifecycle. Decisions follow immutability: superseded ADRs remain archived and link to their replacement.

---

## ADR-001: Frozen Technology Stack — Option A (Full-Stack TypeScript)
- **Status:** `ACCEPTED` (Approved in Phase `1.3` — Frozen Baseline)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
The project requires a maintainable, strictly typed greenfield replication of the Google Gemini web experience for a 20-mark University SCD deliverable, running reliably on the verified local workstation (Windows 11, PowerShell 5.1, Node.js `v24.14.1`, npm `11.11.0`) while enforcing ≤100 physical LOC modularity and full automated testability.

### Decision
Adopt **Option A — Full-Stack TypeScript** as the frozen technology stack:
1. **Frontend:** React + Vite (TypeScript)
2. **Backend Runtime:** Node.js v24 LTS + TypeScript
3. **Gemini SDK:** `@google/genai` (official Google Gen AI SDK for Developer API `v1beta`)
4. **Testing Framework:** Vitest
5. **Code Quality:** ESLint + Prettier

### Rationale
- Single language (`TypeScript`) across frontend, backend, shared contracts, and tests eliminates serialization drift and reduces cognitive overhead.
- Native alignment with verified local Node.js `v24.14.1` (built-in `fetch`, `AbortSignal.timeout`, modern ESM/TS support) and official `@google/genai` SDK support.
- Fast feedback loops via Vite HMR and Vitest, with deterministic formatting/linting for SCD governance compliance.

### Consequences
- All Phase 3+ source modules will use TypeScript (`strict: true`) and obey the ≤100 physical LOC cap.
- `<GEMINI_API_KEY>` remains strictly server-side in the Node.js runtime; Vite must never bundle server secrets (`VITE_*` prefix banned for secrets).
- Architecture style, persistence technology, and streaming protocol remain deliberately uncoupled from this stack choice until Phase 2.

---

## ADR-002: Architectural Style — Layered Modular Monolith with Express + TypeScript
- **Status:** `ACCEPTED` (Approved in Phase `2.1`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
The application must serve a React + Vite SPA, proxy Gemini API streaming requests securely without leaking `<GEMINI_API_KEY>`, persist conversations/attachments locally on Windows, and stay strictly modular under the ≤100 physical LOC cap without unnecessary microservices overhead.

### Decision
Adopt a **Layered Modular Monolith** powered by **Express + TypeScript**: `React + Vite SPA` → `Express Edge Middleware` (`helmet`, CORS, `express-rate-limit`, multipart/JSON limits, `Zod`) → `Thin Controllers` (`/api/v1/*`) → `Orchestrator & Services` (`ChatOrchestrator`, `ConversationService`, `AttachmentService`, `TitleService`, `ModelRegistry`, `ErrorClassifier`) → `Infrastructure Adapters` (`node:sqlite` Repositories, `server/uploads/`, `IAiProvider`).

### Consequences
- Clear unidirectional dependencies enable isolated Vitest unit testing and `supertest` integration testing.
- Thin controllers contain zero SQL and zero `@google/genai` SDK calls, keeping every module ≤100 physical LOC.

---

## ADR-003: Persistence & Binary Storage — Node.js v24 Built-In `node:sqlite` + `server/uploads/`
- **Status:** `ACCEPTED` (Approved in Phase `2.2`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Conversations, multi-turn messages, and attachment metadata require durable local relational storage on Windows (`Node.js v24.14.1`) without fragile native C++ compilation (`node-gyp`) or external database daemons, while binary images/PDFs should stay out of SQLite blobs.

### Decision
1. Use Node.js v24's built-in **`node:sqlite` (`DatabaseSync`)** storing a local SQLite database in git-ignored `data/` with startup pragmas `PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;` and normalized tables `conversations`, `messages`, `attachments` (all parameterized SQL).
2. Store uploaded binaries in git-ignored **`server/uploads/`** using server-generated `<uuid>.<safeExt>` filenames (≤10 MB/file, ≤3 files/message, MIME + magic-byte verification, cascade disk cleanup on conversation delete).

### Consequences
- Zero external DB setup for clean-machine academic demos and zero native addon compile failures on Windows.
- Context assembly queries are fast and bounded via `idx_messages_conv_turn` (latest `20` turns where `status != 'error'`).

---

## ADR-004: Transport & Streaming Protocol — REST JSON (`/api/v1`) + `POST` SSE
- **Status:** `ACCEPTED` (Approved in Phase `2.3`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Resource CRUD maps cleanly to REST JSON, while real-time token streaming requires unidirectional server-to-client push with request bodies (prompts + multipart attachments) and reliable user cancellation (`FR-03`, `FR-04`).

### Decision
Expose **9 `/api/v1` REST endpoints** and use **`POST` Server-Sent Events (`text/event-stream`)** on `/conversations/:id/messages/stream` and `/conversations/:id/regenerate` with formal events `meta`, `delta`, `title`, `done`, and `error`. Propagate client `AbortController.abort()` via Express `req.on('close')` to abort upstream generation and persist accumulated partial text with `status = 'stopped'`.

### Consequences
- Avoids WebSocket state/reconnection complexity while supporting multipart POST bodies and native `fetch` streaming.
- Eliminates dangling `'streaming'` rows on user stop or disconnect.

---

## ADR-005: AI Provider Integration — `IAiProvider` Adapter, Curated Allow-List, Thought Filter & `ErrorClassifier`
- **Status:** `ACCEPTED` (Approved in Phase `2.1` / `2.3`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Phase `1.2` live verification proved `gemini-2.5-flash` is `404`, `gemini-3.1-pro` and `google_search` are `429` on Free Tier, thinking models emit `part.thought` segments, and several endpoints can stall without strict timeouts.

### Decision
1. Isolate `@google/genai` behind an **`IAiProvider`** port implemented by **`GeminiProvider`** (30s `AbortSignal.timeout(30000)` + `x-goog-api-key` header only).
2. Enforce a **curated verified Free-Tier model allow-list** (`gemini-3.5-flash-lite` default, `gemini-3-flash-preview`, `gemini-3.1-flash-lite`).
3. Strip `part.thought === true` parts inside `GeminiProvider` before emitting deltas or parsing JSON titles.
4. Route all exceptions through **`ErrorClassifier`** to return standardized non-leaking `{ error: { code, message, retryable } }` envelopes.

### Consequences
- Orchestrator tests run deterministically against an in-memory `IAiProvider` mock without consuming Free-Tier RPM/RPD quota.
- Raw upstream errors, stack traces, file paths, and `<GEMINI_API_KEY>` can never leak to clients.

---

## ADR-006: Locked Post-Stack TypeScript / React / Node Coding Conventions
- **Status:** `ACCEPTED` (Approved in Phase `2.4`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Enforcing consistent modularity, static safety, formatting, and test quality across client, server, and shared TypeScript modules requires machine-checked conventions before Phase 3/4 scaffolding begins.

### Decision
Lock the conventions documented in [`docs/SECURITY_AND_CONVENTIONS.md`](SECURITY_AND_CONVENTIONS.md):
- ESLint `max-lines: 100` (`skipBlankLines: false, skipComments: false`) on all handwritten `.ts`/`.tsx` source & test files.
- Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, zero `any`); ESM named exports only.
- Naming: `kebab-case.ts`, `PascalCase.tsx`, `I`-prefixed port interfaces (`IAiProvider`).
- Prettier (`2` spaces, `'`, `;`, trailing commas `all`, `printWidth: 100`, `lf`) + `.gitattributes` in `4.1`.
- Testing via `Vitest` + `supertest` + `@testing-library/react`; Conventional Commits.

### Consequences
- Guarantees consistent code quality, automated LOC enforcement, and reproducible cross-OS formatting from the first line of code.

---

## ADR-007: Zero-Dependency DVIE Visual Engine & Isolated `message_visuals` Table
- **Status:** `ACCEPTED` (Implemented in `DVIE-01`)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Integrating the optional **Dynamic Visual Intelligence Engine (DVIE)** on top of the verified `v1.0.0` baseline requires structured visual artifacts (`VisualPlan`), streaming visual status/plan SSE events, persistent visual context per message, and factual self-architecture introspection — without adding external packages (`package-lock.json` locked), without breaking any of the `87` baseline tests, and without pushing near-cap (`≥85` LOC) core files (`shared/src/models.ts`, `message-repo.ts`, `repositories/interfaces.ts`) past the `100` physical LOC ceiling.

### Decision
1. Define DVIE domain contracts and SSE events in isolated shared modules (`shared/src/dvie.ts`, `shared/src/dvie-events.ts`), extending `SseEventName` / `SseEventMap` additively with `'visual_status'` and `'visual_plan'` while leaving `shared/src/models.ts` untouched.
2. Persist visual plans in a dedicated SQLite table **`message_visuals`** (`message_id TEXT PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE`, `kind`, `title`, `payload_json`, `source_type`, `created_at`) created idempotently via `ensureVisualsTable(db)` inside `openDatabase` and managed through `IVisualRepo` / `VisualRepo` (`100%` `?` parameterized SQL), leaving `MessageRepo` untouched.
3. Ground self-architecture inspection (`GET /api/v1/dvie/self-architecture`) directly in live filesystem scans (`repo-scanner.ts` + `self-arch-builder.ts`) across `shared/src`, `server/src`, and `client/src` (`sourceType: 'verified_self_arch'`) with curated offline icon keys (`assetKey`) — eliminating hallucinated modules and external paid/429 asset dependencies.

### Consequences
- Zero new npm dependencies; `package-lock.json` remains unchanged and React 19 compatibility is preserved.
- Deleting any message or conversation automatically cascades deletion to `message_visuals` via `PRAGMA foreign_keys = ON`.
- Subsequent DVIE slices (`DVIE-02` AI planner, `DVIE-03` SVG interactive graph, `DVIE-04` dual-panel UI, `DVIE-05` Customize Interface) plug cleanly into established seams with zero regression risk to core chat.

---

## ADR-008: Vanilla Three.js WebGL Engine, Declarative Zod-Validated `Scene3dPlan` & Isolated `message_visuals_3d` Table
- **Status:** `ACCEPTED` (Implemented in `3D-01`–`3D-03`, `v1.2.0`)
- **Date:** 2026-12-27
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
Extending DVIE with domain-agnostic, interactive 3D runtime visualizations (e.g., biological blood-flow pathways, tiled GPU GEMM arrays, software request/response pipelines) requires real WebGL camera controls, animated curved particle flows, dynamic flow/layer toggles, and per-message persistence—without introducing React 19 peer-dependency conflicts (`@react-three/fiber`), without executing untrusted AI-generated JavaScript/HTML in the browser, without inflating initial SPA load size, and without altering core chat or 2D DVIE modules.

### Decision
1. **Vanilla `three` (`^0.188.0`) + `@types/three` (`^0.188.0`) in `@gemini-clone/client` Only:** Mount a thin imperative Three.js controller (`buildScene3dController`) behind `React.lazy` + Rollup `manualChunks` (`vendor-three`), keeping initial app JS unchanged (`~82.88 kB` raw / `24.87 kB` gzip) and recursively disposing all Three.js geometries, materials, and canvas textures on unmount or scene change.
2. **Declarative, Zod-Validated `Scene3dPlan` JSON (`shared/src/dvie-3d.ts`):** Gemini generates strictly structured JSON (`nodes`, `flows`, `toggles`, `cameraPosition`) normalized (`scene3d-normalizer.ts` + `ensureReferencedToggles`) and validated (`scene3d-validator.ts`: `1..28` nodes, `0..16` flows with `≥2` points, `0..16` toggles, valid `#RRGGBB` colors, finite `Vec3`, unique IDs) before storage or rendering—eliminating arbitrary code execution and XSS risk.
3. **Isolated `message_visuals_3d` Table & On-Demand Endpoints (`server/src/dvie-3d/`):** Persist 3D plans in `message_visuals_3d` (`message_id TEXT PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE`, created idempotently via `ensureVisuals3dTable(db)`) served on-demand via `chatLimiter`-protected `POST /api/v1/conversations/:id/messages/:messageId/visual-3d` (with DB caching + `force` regeneration) and `GET /api/v1/conversations/:id/visuals-3d`.
4. **Accessibility & Environment Resilience:** Auto-pause runtime animations and auto-rotate under `data-motion="reduced"` / `prefers-reduced-motion: reduce`, and render a graceful clickable-node fallback (`Scene3dFallback`) whenever WebGL is unavailable (e.g., headless `jsdom` or restricted browsers).

### Consequences
- Zero React 19 peer-dependency conflicts; zero changes to `server/` or `shared/` dependencies; `App.tsx` stays untouched (`100` LOC).
- Users generate 3D scenes only when clicking **`3D View`** or the **`3D`** tab—protecting Gemini Free-Tier quotas on normal chat turns.
- All `306/306` handwritten source, test, CSS, HTML & config files remain strictly `≤100` physical LOC with zero runtime circular imports.
