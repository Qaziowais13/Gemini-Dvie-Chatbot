# Locked Vertical-Slice Implementation Plan — Phase 3 (`3.2`)

**Status:** Approved (`3.2`) | **Build Sequence:** `Slice 0A [4.1]` → `Slice F [6.3]` (+ conditional `Slice G [6.4]`)  
**Rule:** Every slice delivers a thin, end-to-end verifiable increment satisfying the 6-point blocking DoD in [`docs/TEST_PLAN.md`](TEST_PLAN.md) before advancing.

---

## 1. Vertical-Slice Backlog & Traceability Matrix

| Slice & Sub-Part | Scope & Objective | Features | Requirements | Target Modules | Depends On | Objective Verification Milestone |
|---|---|---|---|---|---|---|
| **`Slice 0A`** `[4.1]` | npm workspaces (`shared`, `server`, `client`), strict TS, ESLint `max-lines: 100`, Prettier, `.gitattributes`, `.env.example`, Vitest & shared DTO/Zod contracts *(prior user approval for generated `package-lock.json`)*. | Foundation | `NFR-02`, `NFR-04`, `NFR-06`, `NFR-07` | Root configs, `shared/src/*` | Phase 3 Exit Gate | `npm run lint`, `format:check`, `typecheck`, and shared schema unit tests pass (`0` violations; all handwritten files ≤100 LOC). |
| **`Slice 0B`** `[4.2]` | Express app factory, `node:sqlite` (`WAL` + `FK ON`) migrations, `helmet`/CORS/rate-limit edge middleware, `ErrorClassifier`, `GET /health`, `GET /models` & minimal React+Vite shell smoke view. | `F-05` (base), `F-08` (edge) | `FR-11`, `FR-14`, `NFR-02`, `NFR-03`, `NFR-06` | `server/src/{app,config,db,errors,middleware,controllers/health,models}`, `client/src/{App,api/http-client}` | `Slice 0A` | `supertest` passes `200` on `/api/v1/health` & `/api/v1/models` with verified allow-list; Vite client renders health/models without secret exposure. |
| **`Slice A`** `[5.1]` | Full Conversation CRUD (`GET/POST/GET:id/PATCH/DELETE /conversations`), SQLite repos, cascade attachment cleanup hook, and Sidebar create/list/select/rename/delete UI. | `F-03` | `FR-05`, `NFR-02`, `NFR-07` | `server/src/{repositories/conversation-repo,services/conversation-service,controllers/conversation-controller}`, `client/src/{hooks/use-conversations,components/Sidebar,ConversationItem}` | `Slice 0B` | `:memory:` SQLite CRUD integration tests + sidebar component tests pass; reload preserves created/renamed conversations and deletes cascade cleanly. |
| **`Slice B`** `[5.2]` | End-to-end text chat: `IAiProvider`/`GeminiProvider` (`@google/genai`, `part.thought` filter, 30s timeout), 20-turn (`status != 'error'`) `context-assembler`, `POST /messages/stream` SSE (`meta`/`delta`/`title`/`done`/`error`), `AbortController` → `req.on('close')` → `status='stopped'`, Turn-1 JSON auto-title & streaming composer UI. | `F-01`, `F-02`, `F-03` (auto-title), `F-08` | `FR-01`–`FR-04`, `FR-06`, `FR-14`, `NFR-01`, `NFR-03` | `server/src/{ai/*,services/chat-orchestrator,context-assembler,title-service,stream-lock,controllers/stream-controller}`, `client/src/{api/sse-client,hooks/use-chat-stream,components/ChatViewport,PromptComposer}` | `Slice A` | Fake `IAiProvider` SSE tests verify multi-turn context cap, incremental deltas, Turn-1 JSON title event, and Stop abort persisting `status='stopped'`. |
| **`Slice C`** `[5.3]` | Sanitized Markdown (`react-markdown` + `rehype-sanitize`), syntax-highlighted fenced code blocks, one-click copy, `POST /conversations/:id/regenerate`, and `ErrorClassifier` non-leaking recovery banners (`429`/`504`/`502`/`404`). | `F-06`, `F-08` | `FR-12`, `FR-14`, `NFR-02`, `NFR-03` | `server/src/{services/chat-orchestrator,errors/error-classifier}`, `client/src/components/{MarkdownContent,CodeBlock,MessageActions,ErrorBanner}` | `Slice B` | XSS sanitization tests block script/JS URLs; regenerate replaces trailing reply; fault-injected `429`/`504` responses render safe retryable banner. |
| **`Slice D`** `[6.1]` | Multimodal PNG/JPEG/WEBP & PDF pipeline: `multer` limits (`≤10 MB`, `≤3` files), dual MIME + magic-byte validation, `server/uploads/<uuid>.<safeExt>`, `inlineData` dispatch, cascade disk delete, and composer upload/preview tray. | `F-04`, `F-08` | `FR-07`–`FR-09`, `NFR-02`, `NFR-03` | `server/src/{storage/*,middleware/upload-middleware,repositories/attachment-repo,services/attachment-service}`, `client/src/{hooks/use-attachments,components/AttachmentTray}` | `Slice B` | Valid PNG/PDF upload tests pass `inlineData` assembly & cascade unlink; spoofed magic bytes (`422`), >10 MB/>3 files (`413`), and path traversal rejected. |
| **`Slice E`** `[6.2]` | Verified Model Selector UI & switching (`gemini-3.5-flash-lite` default, `gemini-3-flash-preview`, `gemini-3.1-flash-lite`), `PATCH` model persistence, `422` allow-list guard, and clear Free-Tier notices for Pro (`429`) & `google_search` (`429`). | `F-05`, `F-08` | `FR-10`, `FR-11`, `NFR-03` | `server/src/controllers/models-controller`, `shared/src/models.ts`, `client/src/components/{HeaderBar,ModelSelector}` | `Slice B` | Selecting each verified model routes exact ID to `IAiProvider`; unlisted/deprecated IDs (`gemini-2.5-flash`, `gemini-pro-latest`) return `422`. |
| **`Slice F`** `[6.3]` | Responsive Gemini-inspired shell polish, starter prompt cards (`WelcomeScreen`), collapsible drawer, Light/Dark theme persistence, keyboard/ARIA accessibility, and rate-limit + duplicate-submit lock hardening. | `F-07`, `F-08` | `FR-13`, `FR-14`, `NFR-05`, `NFR-06`, `NFR-08` | `client/src/{styles/*,hooks/use-theme,components/AppShell,WelcomeScreen,ThemeToggle}`, `server/src/middleware/security-middleware` | `Slice C`, `Slice D`, `Slice E` | Full MVP regression passes; theme persists across reload; keyboard nav & ARIA checks pass; duplicate concurrent stream submits blocked cleanly. |
| **`Slice G`** `[6.4]` *(Conditional)* | **Post-MVP Stretch Only:** Sidebar keyword search, chat pinning, Markdown/JSON export, optional system instructions & token usage badge — *executed ONLY if `Slice 0A`–`Slice F` pass all gates with schedule buffer and explicit user approval*. | `F-09`–`F-11` *(Stretch)* | Post-MVP Stretch | Incremental extensions within existing `≤100` LOC boundaries | `Slice F` + User Gate | Conditional: must preserve 100% MVP green gates, `≤100` LOC cap, and zero regressions. |

---

## 2. Approved Slice Dependency Graph

```mermaid
flowchart LR
  S0A["Slice 0A [4.1]: Workspaces, Tooling & Shared Contracts"]
  S0B["Slice 0B [4.2]: Server Edge, node:sqlite, /health & /models"]
  SA["Slice A [5.1]: Conversation CRUD & Sidebar (F-03)"]
  SB["Slice B [5.2]: Text Chat, SSE Stream, Stop & Auto-Title (F-01, F-02)"]
  SC["Slice C [5.3]: Sanitized Markdown, Copy & Regenerate (F-06, F-08)"]
  SD["Slice D [6.1]: Multimodal PNG/PDF Pipeline (F-04)"]
  SE["Slice E [6.2]: Verified Model Selector & Tier UX (F-05)"]
  SF["Slice F [6.3]: Gemini Shell Polish, Theme, A11y & Hardening (F-07, F-08)"]
  SG["Slice G [6.4]: Conditional Stretch (F-09..F-11)"]

  S0A --> S0B
  S0B --> SA
  SA --> SB
  SB --> SC
  SB --> SD
  SB --> SE
  SC --> SF
  SD --> SF
  SE --> SF
  SF -. "Conditional (MVP Gate + Approval)" .-> SG
```
