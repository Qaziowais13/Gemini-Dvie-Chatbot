# Requirements Traceability Matrix (RTM v1.0 — Phase 1 Baseline)

**Purpose:** Maintain 100% bidirectional traceability from approved SRS requirements (`FR-01`–`FR-14`, `NFR-01`–`NFR-08`) to MVP features (`F-01`–`F-08`), verification methods, and target delivery phases. Implementation module & test IDs will be populated in Phases 3–9.

## 1. Functional Requirements Traceability (`FR-01`–`FR-14`)

| Req ID | Requirement Summary | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `FR-01` | Submit text prompt & render Gemini response | `F-01` | Unit + Integration + Live Smoke | Phase 4, 7, 8 | BASELINE APPROVED |
| `FR-02` | Multi-turn conversation context (`contents[]`) | `F-01` | Unit + API Contract Test | Phase 4, 8 | BASELINE APPROVED |
| `FR-03` | Real-time incremental response streaming (`ADR-004`) | `F-02` | Stream Parser Unit + Integration | Phase 2, 4, 7, 8 | BASELINE APPROVED |
| `FR-04` | Stop/Abort in-flight streaming generation | `F-02` | AbortController Unit + UI Test | Phase 4, 7, 8 | BASELINE APPROVED |
| `FR-05` | Conversation CRUD backed by `ADR-003` storage | `F-03` | Persistence Integration + UI Test | Phase 2, 5, 7, 8 | BASELINE APPROVED |
| `FR-06` | Schema-constrained JSON auto-titling | `F-03` | JSON Schema Unit + Integration | Phase 4, 5 | BASELINE APPROVED |
| `FR-07` | Image upload (`PNG/JPEG/WEBP`), preview & `inlineData` | `F-04` | Validator Unit + Multimodal Test | Phase 6, 7, 8 | BASELINE APPROVED |
| `FR-08` | PDF document upload (`application/pdf`) & extraction | `F-04` | Multimodal Integration Test | Phase 6, 7, 8 | BASELINE APPROVED |
| `FR-09` | Client & server MIME/size attachment validation | `F-04`, `F-08` | Negative Unit & API Tests | Phase 6, 7 | BASELINE APPROVED |
| `FR-10` | Switch among verified accessible Flash models | `F-05` | Registry Unit + Selector UI Test | Phase 4, 7, 8 | BASELINE APPROVED |
| `FR-11` | Tier/capability badges & block `404`/`429` models | `F-05`, `F-08` | Allowlist Unit + UI State Test | Phase 4, 7 | BASELINE APPROVED |
| `FR-12` | Sanitized Markdown, code highlighting, copy, regenerate | `F-06` | XSS Sanitization + UI Tests | Phase 7, 8 | BASELINE APPROVED |
| `FR-13` | Responsive Gemini-inspired shell, sidebar & theme | `F-07` | Component + Viewport + A11y Test | Phase 7, 8 | BASELINE APPROVED |
| `FR-14` | Server-only API proxy & normalized error handling | `F-08` | Error Mapper Unit + Integration | Phase 3, 4, 8 | BASELINE APPROVED |

## 2. Non-Functional Requirements Traceability (`NFR-01`–`NFR-08` — ISO/IEC 25010)

| Req ID | ISO/IEC 25010 Quality | Feature(s) | Verification Method | Target Phase(s) | Status |
|---|---|---|---|---|---|
| `NFR-01` | Performance Efficiency (TTFC ≤ 3.0s) | `F-01`, `F-02` | Latency Measurement & Stream Benchmark | Phase 4, 9 | BASELINE APPROVED |
| `NFR-02` | Security (Secret Hygiene & XSS Sanitization) | `F-06`, `F-08` | `.gitignore`/Bundle Audit + XSS Tests | Phase 1, 3, 7, 9 | PARTIAL (1.5 DONE) |
| `NFR-03` | Reliability (Timeouts & `429`/`404` Recovery) | `F-02`, `F-08` | Fault-Injection & Timeout Tests | Phase 4, 8, 9 | BASELINE APPROVED |
| `NFR-04` | Maintainability (≤100 LOC, Strict TS, Lint) | All (`F-01`–`F-08`) | `LOC_LEDGER.md` Audit + `tsc`/ESLint | Phase 1, 3–10 | PARTIAL (1.5 DONE) |
| `NFR-05` | Usability & Accessibility (Keyboard, ARIA) | `F-06`, `F-07` | Keyboard Nav & ARIA Verification | Phase 7, 8, 9 | BASELINE APPROVED |
| `NFR-06` | Compatibility (PowerShell 5.1, Node 24, Path Space) | All (`F-01`–`F-08`) | Clean Windows Runbook Verification | Phase 3, 9, 10 | BASELINE APPROVED |
| `NFR-07` | Testability (Automated Vitest Suite) | All (`F-01`–`F-08`) | Vitest Coverage & Contract Runs | Phase 3–9 | BASELINE APPROVED |
| `NFR-08` | Functional Suitability (100% RTM Closure) | All (`F-01`–`F-08`) | Phase 9 RTM Closure Audit | Phase 1, 9, 10 | PARTIAL (1.5 DONE) |
