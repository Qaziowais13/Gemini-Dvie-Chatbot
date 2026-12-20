# Requirements Traceability Matrix (RTM v1.0 — Phase 1 Baseline)

**Purpose:** Maintain 100% bidirectional traceability from approved SRS requirements (`FR-01`–`FR-14`, `NFR-01`–`NFR-08`) to MVP features (`F-01`–`F-08`), verification methods, and target delivery phases. Implementation module & test IDs will be populated in Phases 3–9.

## 1. Functional Requirements Traceability (`FR-01`–`FR-14`)

| Req ID | Requirement Summary | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `FR-01` | Submit text prompt & render Gemini response | `F-01` | Unit + Integration + Live Smoke | Phase 5, 6 | IN PROGRESS (`5.2`: `ChatOrchestrator`, `POST /messages/stream`, `chat-live.smoke.test.ts` green) |
| `FR-02` | Multi-turn conversation context (`contents[]`) | `F-01` | Unit + API Contract Test | Phase 5 | IN PROGRESS (`5.2`: `context-assembler.ts` 20-turn cap + multi-turn `chat-stream.api.test.ts` green) |
| `FR-03` | Real-time incremental response streaming (`ADR-004`) | `F-02` | Stream Parser Unit + Integration | Phase 5 | IN PROGRESS (`5.2`: `sse-writer.ts`, `stream-turn-runner.ts` `meta`/`delta`/`done`/`error`) |
| `FR-04` | Stop/Abort in-flight streaming generation | `F-02` | AbortController Unit + UI Test | Phase 5 | IN PROGRESS (`5.2`: `res.on('close')` abort + `stream-abort.unit.test.ts` persists `status='stopped'`) |
| `FR-05` | Conversation CRUD & regenerate backed by `ADR-003` storage | `F-03`, `F-06` | Persistence Integration + UI Test | Phase 5, 6 | IN PROGRESS (`5.1`–`5.2`: 5 CRUD routes + `RegenerateService` `POST /regenerate` green) |
| `FR-06` | Schema-constrained JSON auto-titling & title validation | `F-03` | JSON Schema Unit + Integration | Phase 5 | IN PROGRESS (`5.1`: `1..60` trimmed title CRUD validation & persistence; Turn-1 auto-title in `5.2`) |
| `FR-07` | Image upload (`PNG/JPEG/WEBP`), preview & `inlineData` | `F-04` | Validator Unit + Multimodal Test | Phase 6, 7, 8 | BASELINE APPROVED |
| `FR-08` | PDF document upload (`application/pdf`) & extraction | `F-04` | Multimodal Integration Test | Phase 6, 7, 8 | BASELINE APPROVED |
| `FR-09` | Client & server MIME/size attachment validation | `F-04`, `F-08` | Negative Unit & API Tests | Phase 6, 7 | BASELINE APPROVED |
| `FR-10` | Switch among verified accessible Flash models | `F-05` | Registry Unit + Selector UI Test | Phase 4, 6 | IN PROGRESS (`4.3`: `model-registry.ts`, `models-controller.ts`, `GET /api/v1/models`) |
| `FR-11` | Tier/capability badges & block `404`/`429` models | `F-05`, `F-08` | Allowlist Unit + UI State Test | Phase 4, 6 | IN PROGRESS (`4.3`: `assertAllowedModel` `400 VALIDATION_ERROR` + `models.api.test.ts`) |
| `FR-12` | Sanitized Markdown, code highlighting, copy, regenerate & thought filter | `F-06` | Thought Filter + XSS + UI Tests | Phase 4, 5 | IN PROGRESS (`4.3`: `chunk-filter.ts` strips `part.thought`, `422 SAFETY_BLOCKED`) |
| `FR-13` | Responsive Gemini-inspired shell, sidebar, theme & model adapter hookup | `F-07` | Component + API + A11y Test | Phase 4, 6 | IN PROGRESS (`4.1`–`4.3`: `App.tsx`/tokens + `GET /api/v1/models` ready) |
| `FR-14` | Server-only API proxy & normalized error handling | `F-08` | Error Mapper Unit + Integration | Phase 4, 5, 6 | IN PROGRESS (`4.2`: `env.ts`, `logger.ts`, `error-classifier.ts`, `app.ts`, `health.api.test.ts`) |

## 2. Non-Functional Requirements Traceability (`NFR-01`–`NFR-08` — ISO/IEC 25010)

| Req ID | ISO/IEC 25010 Quality | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `NFR-01` | Performance Efficiency (TTFC ≤ 3.0s) | `F-01`, `F-02` | Latency Measurement & Stream Benchmark | Phase 4, 5, 7 | IN PROGRESS (`5.2`: live E2E `ChatOrchestrator` stream passed in `1.02s`) |
| `NFR-02` | Security (Secret Hygiene, SQLi, Path Safety & XSS) | `F-06`, `F-08` | `.gitignore`/SQLi/Traversal/XSS Tests | Phase 1, 4, 5, 7 | IN PROGRESS (`5.2`: sanitized SSE `error` event zero-leak verified in `chat-stream.api.test.ts`) |
| `NFR-03` | Reliability (Timeouts & `429`/`404` Recovery) | `F-02`, `F-08` | Fault-Injection & Timeout Tests | Phase 4, 5, 7 | IN PROGRESS (`5.2`: mid-stream `429` classified + partial reply saved as `stopped`) |
| `NFR-04` | Maintainability (≤100 LOC, Strict TS, Lint) | All (`F-01`–`F-08`) | `LOC_LEDGER.md` Audit + `tsc`/ESLint | Phase 1, 4–10 | ENFORCED (`4.1`–`5.2`: DRY `stream-turn-runner.ts`, ESLint `max-lines: 100`, `0` violations) |
| `NFR-05` | Usability & Accessibility (Keyboard, ARIA) | `F-06`, `F-07` | Keyboard Nav & ARIA Verification | Phase 4, 5, 6, 7 | IN PROGRESS (`5.1`: persistent conversation history API ready for sidebar UX) |
| `NFR-06` | Compatibility (PowerShell 5.1, Node 24, Path Space) | All (`F-01`–`F-08`) | Clean Windows Runbook Verification | Phase 4, 9, 10 | IN PROGRESS (`4.1`–`4.2`: `.gitattributes` LF, `fileURLToPath`, green Windows gates) |
| `NFR-07` | Testability (Automated Vitest Suite) | All (`F-01`–`F-08`) | Vitest Coverage & Contract Runs | Phase 4–9 | IN PROGRESS (`4.1`–`5.2`: `46` offline tests + `2` gated live smoke tests passing) |
| `NFR-08` | Functional Suitability (100% RTM Closure) | All (`F-01`–`F-08`) | Phase 9 RTM Closure Audit | Phase 1, 9, 10 | PARTIAL (1.5 DONE) |
