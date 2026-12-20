# Approved Feature Catalogue (v1.0 — Phase 1.4 Baseline)

**Scope Policy:** MVP (`F-01`–`F-08`) is frozen for implementation; Stretch (`F-09`–`F-11`) is post-MVP only; Out-of-Scope (`F-12`–`F-16`) is excluded. Phase 2 ADRs govern architecture (`ADR-002`), persistence (`ADR-003`), and streaming transport (`ADR-004`).

## 1. MVP Features (`F-01`–`F-08`)

### `F-01` — Conversational Text Chat & Multi-Turn Context
- **Workflow:** User enters prompt → sends to active conversation → receives contextual Gemini response appended to thread.
- **Frontend:** Prompt composer, user/assistant message bubbles, auto-scroll, optimistic user turn rendering.
- **Backend:** Turn assembly from conversation history (`contents[]`), `@google/genai` dispatch, thought-part filtering.
- **API Feasibility:** Verified `HTTP 200` on `gemini-3.5-flash-lite` (unary 1828 ms; 3-turn recall 1422 ms).
- **Dependencies:** `ADR-002` (module boundaries), `F-03` (history store), `F-08` (API proxy).
- **Acceptance Criteria:** Follow-up turns accurately recall earlier facts in the same conversation (`FR-01`, `FR-02`).
- **Tests:** Unit tests for context window builder + integration test verifying multi-turn payload order.

### `F-02` — Real-Time Streaming Responses & Stop Control
- **Workflow:** User submits prompt → tokens render incrementally as generated → optional Stop click aborts stream cleanly.
- **Frontend:** Progressive text cursor/renderer, Send-to-Stop toggle button, partial output preservation on cancel.
- **Backend:** Upstream streaming consumption via `@google/genai`, incremental chunk forwarding (`ADR-004`), `AbortController` propagation.
- **API Feasibility:** Verified `HTTP 200` on `streamGenerateContent?alt=sse` (1106 ms TTFC, 7 text chunks).
- **Dependencies:** `ADR-004` (streaming protocol), `F-01`, `F-08`.
- **Acceptance Criteria:** Multiple incremental chunks render visibly before completion; Stop halts stream safely (`FR-03`, `FR-04`).
- **Tests:** Stream parser unit tests, abort-signal cancellation test, UI progressive rendering test.

### `F-03` — Conversation History & Lifecycle Management
- **Workflow:** User starts new chat, switches saved chats in sidebar, auto-titles on first turn, renames, or deletes chats.
- **Frontend:** Sidebar thread list, New Chat button, inline rename input, delete confirmation dialog.
- **Backend:** CRUD handlers over `ADR-003` persistence adapter; schema-constrained JSON auto-title generator.
- **API Feasibility:** Structured JSON output (`responseSchema`) verified `HTTP 200` (718 ms) for clean title generation.
- **Dependencies:** `ADR-003` (storage engine), `F-01`.
- **Acceptance Criteria:** Conversations survive reload; rename/delete update UI and storage consistently (`FR-05`, `FR-06`).
- **Tests:** Persistence repository CRUD tests, JSON title schema validation test, sidebar state sync test.

### `F-04` — Multimodal Image & PDF Attachments
- **Workflow:** User selects PNG/JPEG/WEBP image or PDF → sees attachment chip/preview → sends with prompt for analysis.
- **Frontend:** File picker/dropzone, thumbnail/PDF badge preview, remove button, client-side MIME/size feedback.
- **Backend:** Strict MIME allowlist + byte-size validation, in-memory base64 `inlineData` part construction.
- **API Feasibility:** Verified `HTTP 200` on `gemini-3.5-flash-lite` for both PNG (1541 ms) and PDF (710 ms).
- **Dependencies:** `F-01`, `F-08` (validation & error handling).
- **Acceptance Criteria:** Valid PNG/PDF prompts return accurate visual/text analysis; invalid files rejected cleanly (`FR-07`–`FR-09`).
- **Tests:** MIME/size validator unit tests, `inlineData` encoding tests, rejected-upload negative tests.

### `F-05` — Verified Model Selector & Capability Awareness
- **Workflow:** User opens model picker → selects among verified Flash models → subsequent turns use chosen model.
- **Frontend:** Compact header model dropdown showing display name, token limits, and Free-Tier availability badges.
- **Backend:** Verified model registry endpoint (`gemini-3.5-flash-lite` default, `gemini-3-flash-preview`, `gemini-3.1-flash-lite`).
- **API Feasibility:** All 3 listed Flash models verified `HTTP 200`; `2.5-flash` (`404`) and Pro (`429`) excluded from active selection.
- **Dependencies:** `F-01`, `F-08`.
- **Acceptance Criteria:** Switching model routes requests to exact verified ID and rejects unlisted/deprecated IDs (`FR-10`, `FR-11`).
- **Tests:** Model allowlist validation unit test, selector UI switching test, invalid model rejection test.

### `F-06` — Rich Markdown, Code Highlighting & Message Actions
- **Workflow:** Assistant outputs formatted text/code → UI renders sanitized Markdown → user copies code/text or regenerates.
- **Frontend:** Sanitized Markdown renderer, syntax-highlighted fenced code blocks, per-block Copy + Regenerate controls.
- **Backend:** Preserves raw Markdown text cleanly; supports regenerate request reusing prior user turn context.
- **API Feasibility:** Native Markdown output verified across unary and streaming responses (`HTTP 200`).
- **Dependencies:** `F-01`, `F-02`.
- **Acceptance Criteria:** Code blocks highlight & copy cleanly; XSS payloads sanitized; regenerate replaces last reply (`FR-12`, `NFR-02`).
- **Tests:** Markdown XSS sanitization tests, code-copy button test, regenerate flow test.

### `F-07` — Responsive Gemini-Inspired UI & Theme Toggle
- **Workflow:** User lands on starter screen → toggles sidebar or Light/Dark theme → uses app across desktop or narrow viewports.
- **Frontend:** Minimalist Gemini-inspired shell, starter prompt cards, collapsible drawer, CSS variable Light/Dark theme.
- **Backend:** None (client presentation & local theme preference).
- **API Feasibility:** N/A (client-side UX baseline verified in `1.3`).
- **Dependencies:** `F-03`, `F-05`, `F-06`.
- **Acceptance Criteria:** Responsive layout with no overflow; keyboard navigable; theme persists across reloads (`FR-13`, `NFR-05`).
- **Tests:** Component render tests, theme toggle persistence test, ARIA/keyboard accessibility checks.

### `F-08` — Secure API Proxy, Timeouts & Normalized Quota/Error Feedback
- **Workflow:** Backend proxies all Gemini calls with `<GEMINI_API_KEY>`, enforces timeouts, and returns structured errors to UI.
- **Frontend:** Non-blocking error banners with actionable retry hints for `429` quota, timeout, and validation errors.
- **Backend:** Server-only `x-goog-api-key` auth, `AbortSignal` timeouts, unified error envelope mapping `400`/`404`/`429`/`504`.
- **API Feasibility:** Verified real `404` (`2.5-flash`), `429` (Pro/Search), and timeout behaviors in `1.2`.
- **Dependencies:** `ADR-002`, `.gitignore` / env config hygiene.
- **Acceptance Criteria:** Zero secrets in client bundle/logs; `429`/timeout errors display clear user guidance without crash (`FR-14`, `NFR-02`, `NFR-03`).
- **Tests:** Error mapper unit tests (`404`/`429`/timeout), secret-leak check, UI error banner test.

## 2. Stretch Features (`F-09`–`F-11` — Post-MVP Governance Status)
| ID | Feature | Governance Decision & Implementation Status (`6.4` / `Slice G`) |
|---|---|---|
| `F-09` | Thinking Summary Accordion | **APPROVED & IMPLEMENTED (`6.4` / `Slice G`):** Optional collapsed-by-default "Thought process" accordion (`ThinkingAccordion.tsx`) fed via separate SSE `event: thinking` and nullable SQLite `messages.thinking` column (`thinkingConfig: { includeThoughts: true }` on `models/gemini-3-flash-preview`), strictly isolated from visible Markdown output (`FR-12`). |
| `F-10` | Canvas Workspace | **DEFERRED FUTURE ENHANCEMENT (`6.4` Gate):** Formally deferred post-MVP to preserve focused chat UX, strict 100-LOC discipline, and zero-defect Phase 7–10 QA sign-off. |
| `F-11` | Local Tool Calling | **DEFERRED FUTURE ENHANCEMENT (`6.4` Gate):** Formally deferred post-MVP (alongside server-side tool execution sandboxing) to keep academic scope clean, secure, and reproducible. |

## 3. Out-of-Scope Features (`F-12`–`F-16` — Explicitly Excluded)
| ID | Excluded Feature | Exclusion Rationale |
|---|---|---|
| `F-12` | Google Search Grounding (`google_search`) | Verified `HTTP 429 RESOURCE_EXHAUSTED` on Developer API Free Tier (`1.2`). |
| `F-13` | Pro Reasoning Models (`gemini-3.1-pro`) | Verified Free-Tier `limit: 0` across RPM/RPD/IPM/IPD (`1.2`). |
| `F-14` | Multi-User Auth / OAuth / Multi-Tenancy | Single-user local academic workstation scope. |
| `F-15` | Live Voice/Video, Image/Music Gen & Extensions | Out of text + image/PDF multimodal chat MVP scope. |
| `F-16` | Cloud Production Hosting & Billing Integration | Local reproducible demo & academic evaluation only. |
