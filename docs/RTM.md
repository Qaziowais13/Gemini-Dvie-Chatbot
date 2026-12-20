# Requirements Traceability Matrix (RTM v1.0 — Phase 1 Baseline)

**Purpose:** Maintain 100% bidirectional traceability from approved SRS requirements (`FR-01`–`FR-14`, `NFR-01`–`NFR-08`) to MVP features (`F-01`–`F-08`), verification methods, and target delivery phases. Implementation module & test IDs will be populated in Phases 3–9.

## 1. Functional Requirements Traceability (`FR-01`–`FR-14`)

| Req ID | Requirement Summary | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `FR-01` | Submit text prompt & render Gemini response | `F-01` | Unit + Integration + Live Smoke | Phase 5, 6 | IN PROGRESS (`5.2`–`5.3`: `ChatOrchestrator` + `PromptComposer`/`useChatStream`/`MessageList` green) |
| `FR-02` | Multi-turn conversation context (`contents[]`) | `F-01` | Unit + API Contract Test | Phase 5 | IN PROGRESS (`5.2`: `context-assembler.ts` 20-turn cap + multi-turn `chat-stream.api.test.ts` green) |
| `FR-03` | Real-time incremental response streaming (`ADR-004`) | `F-02` | Stream Parser Unit + Integration | Phase 5 | IN PROGRESS (`5.2`–`5.3`: server `sse-writer.ts` + client `sse-client.ts`/`sse-frame-parser.ts` LF/CRLF verified) |
| `FR-04` | Stop/Abort in-flight streaming generation | `F-02` | AbortController Unit + UI Test | Phase 5 | IN PROGRESS (`5.2`–`5.3`: server `res.on('close')` + client `AbortController` Stop toggle & `stopped` badge verified) |
| `FR-05` | Conversation CRUD & regenerate backed by `ADR-003` storage | `F-03`, `F-06` | Persistence Integration + UI Test | Phase 5, 6 | IN PROGRESS (`5.1`–`5.3`: CRUD API + `Sidebar`/`ConversationItem`/`ConfirmDialog` + Regenerate verified) |
| `FR-06` | Schema-constrained JSON auto-titling & title validation | `F-03` | JSON Schema Unit + Integration | Phase 5, 6 | VERIFIED (`6.1`: `TitleService` + deterministic `429`/timeout fallback + Turn-1 SSE `title` + `auto-title.api.test.ts` + `live-title-sync.test.tsx` + live title smoke green) |
| `FR-07` | Image upload (`PNG/JPEG/WEBP`), preview & `inlineData` | `F-04` | Validator Unit + Multimodal Test | Phase 6, 7, 8 | VERIFIED (`6.2`: `file-validator.ts`, `upload-store.ts`, `AttachmentChips`/`FileDropzone`, `FormData` SSE, `multimodal-upload.api.test.ts` + live PNG `Red` smoke green) |
| `FR-08` | PDF document upload (`application/pdf`) & extraction | `F-04` | Multimodal Integration Test | Phase 6, 7, 8 | VERIFIED (`6.2`: PDF `%PDF-` magic-byte check, `inlineData` context loading, PDF chip/pill UI, live PDF `AURORA-7319` smoke green) |
| `FR-09` | Client & server MIME/size attachment validation | `F-04`, `F-08` | Negative Unit & API Tests | Phase 6, 7 | VERIFIED (`6.2`: client `file-guards.ts` + server `magic-bytes.ts`/`upload-middleware.ts` `400 INVALID_FILE` & `413 FILE_TOO_LARGE` zero-orphan tests green) |
| `FR-10` | Switch among verified accessible Flash models | `F-05` | Registry Unit + Selector UI Test | Phase 4, 6 | VERIFIED (`6.1`: `models-api.ts`, `use-models.ts`, `ModelSelector`, `PATCH` + stream/regenerate propagation, `model-selector.test.tsx` + 3-model live smoke green) |
| `FR-11` | Tier/capability badges & block `404`/`429` models | `F-05`, `F-08` | Allowlist Unit + UI State Test | Phase 4, 6 | VERIFIED (`4.3`, `6.1`: `assertAllowedModel` `400 VALIDATION_ERROR` + `ModelSelector` curated 3-model options & capability notes) |
| `FR-12` | Sanitized Markdown, code highlighting, copy, regenerate & thought filter | `F-06`, `F-09` | Thought Filter + XSS + UI Tests | Phase 4, 5, 6 | VERIFIED (`4.3`–`6.4`: `chunk-filter.ts` routes `part.thought` strictly into separate `thinking`, `ThinkingAccordion` collapsed by default, live `281`-char thought summary isolated from `1099`-char answer) |
| `FR-13` | Responsive Gemini-inspired shell, sidebar, theme & model adapter hookup | `F-07` | Component + API + A11y Test | Phase 4, 5, 6 | VERIFIED (`5.3`–`6.3`: `AppShell`, mobile drawer, `EmptyWelcome`, Light/Dark, TopBar `ModelSelector`, clean vendor chunking & zero-warning `vite build`) |
| `FR-14` | Server-only API proxy & normalized error handling | `F-08` | Error Mapper Unit + Integration | Phase 4, 5, 6 | VERIFIED (`4.2`–`6.3`: `rate-limiter.ts` general/chat `429`, `edge-resilience.api.test.ts` `400`/`429`/`504`/`422` zero-leak, `error-recovery.test.tsx` green) |

## 2. Non-Functional Requirements Traceability (`NFR-01`–`NFR-08` — ISO/IEC 25010)

| Req ID | ISO/IEC 25010 Quality | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `NFR-01` | Performance Efficiency (TTFC ≤ 3.0s) | `F-01`, `F-02` | Latency Measurement & Stream Benchmark | Phase 4, 5, 7 | IN PROGRESS (`6.1`: live 3-model smoke `1.07s`–`1.26s`, live auto-title `1.55s`, E2E stream `0.88s`) |
| `NFR-02` | Security (Secret Hygiene, SQLi, Path Safety & XSS) | `F-06`, `F-08` | `.gitignore`/SQLi/Traversal/XSS Tests | Phase 1, 4, 5, 6, 7 | IN PROGRESS (`6.2`: magic-byte spoofing blocked `400 INVALID_FILE`, traversal filenames sanitized, UUID storage + cascade/rollback cleanup verified) |
| `NFR-03` | Reliability (Timeouts & `429`/`404` Recovery) | `F-02`, `F-08` | Fault-Injection & Timeout Tests | Phase 4, 5, 6, 7 | VERIFIED (`5.2`–`6.3`: `inFlightRef` duplicate-submit lock, SSE `429`/`504`/`422` classification, draft preservation & fresh-state Retry recovery verified) |
| `NFR-04` | Maintainability (≤100 LOC, Strict TS, Lint) | All (`F-01`–`F-09`) | `LOC_LEDGER.md` Audit + `tsc`/ESLint | Phase 1, 4–10 | ENFORCED (`4.1`–`6.4`: ESLint `max-lines: 100`, zero `any`, idempotent SQLite migration, `0` violations) |
| `NFR-05` | Usability & Accessibility (Keyboard, ARIA) | `F-06`, `F-07`, `F-09` | Keyboard Nav & ARIA Verification | Phase 4, 5, 6, 7 | VERIFIED (`5.3`–`6.4`: `aria-expanded` collapsed-by-default `ThinkingAccordion`, drag-drop, composer Enter/Shift+Enter, `ErrorBanner` Retry, Light/Dark) |
| `NFR-06` | Compatibility (PowerShell 5.1, Node 24, Path Space) | All (`F-01`–`F-09`) | Clean Windows Runbook Verification | Phase 4, 9, 10 | IN PROGRESS (`4.1`–`6.4`: `.gitattributes` LF, zero-warning vendor-chunked `vite build` & `5/5` live smoke green on Windows) |
| `NFR-07` | Testability (Automated Vitest Suite) | All (`F-01`–`F-09`) | Vitest Coverage & Contract Runs | Phase 4–9 | IN PROGRESS (`4.1`–`6.4`: `84` offline tests + `5` gated live smoke tests passing across 3 workspaces) |
| `NFR-08` | Functional Suitability (100% RTM Closure) | All (`F-01`–`F-08`) | Phase 9 RTM Closure Audit | Phase 1, 9, 10 | PARTIAL (1.5 DONE) |
