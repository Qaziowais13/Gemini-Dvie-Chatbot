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
