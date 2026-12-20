# Risk-Based Test Plan & Quality Gates — Phase 3 (`3.3`)

**Status:** Approved (`3.3`) | **Methodology:** ISTQB Risk-Based Testing aligned to `FR-01`–`FR-14`, `NFR-01`–`NFR-08`, and OWASP Top 10/ASVS.

---

## 1. ISTQB Risk-Based Test Matrix

| Test Level / Category | Tooling & Runtime Isolation | Primary Risk Focus | Scope & Key Verification Targets |
|---|---|---|---|
| **1. Unit Tests** | `Vitest` (pure in-memory, zero disk/network) | Logic bugs, thought leakage, schema drift | `thought-filter`, `error-classifier`, `magic-bytes`, `context-assembler` (20-turn `status != 'error'` cap), shared Zod schemas, SSE frame parser. |
| **2. Integration / API Tests** | `Vitest` + `supertest` + **`:memory:` `node:sqlite`** + **Fake `IAiProvider`** + temp upload dir | Broken HTTP/SSE contracts, DB integrity, abort leaks | All 9 `/api/v1` endpoints, SQLite FK cascades, SSE ordering (`meta` → `delta` → `title` → `done`/`error`), `AbortController` → `req.on('close')` → `status='stopped'`, regenerate flow, cascade disk unlink. |
| **3. Opt-In Live Gemini API Smoke** | `Vitest` (`server/tests/live/`), strictly gated by **`RUN_LIVE_API_TESTS=1`** | Real upstream drift, auth/header issues, latency | Excluded from default `npm test` to preserve Free-Tier quota. When enabled, runs minimal smoke probes on `gemini-3.5-flash-lite` (unary text, SSE stream, JSON title, in-memory PNG/PDF). |
| **4. Frontend Component Tests** | `Vitest` + `@testing-library/react` + `jsdom` | UI state desync, broken stream/stop UX, A11y regressions | `Sidebar`, `ChatViewport`, `MarkdownContent`, `CodeBlock`, `PromptComposer`, `AttachmentTray`, `ModelSelector`, `ThemeToggle`, `ErrorBanner`; Enter/Shift+Enter, Escape, ARIA labels. |
| **5. OWASP Security & Boundary Tests** | `Vitest` + `supertest` + Testing Library + secret scan | XSS, SQLi, upload spoofing, traversal, quota abuse, secret leaks | `<script>`/`javascript:` Markdown sanitization; SQLi payloads in IDs/titles; magic-byte mismatch (`400 INVALID_FILE`); `../` filename traversal; `>10 MB` / `>3` files (`413 FILE_TOO_LARGE`); unlisted/deprecated model IDs (`400 VALIDATION_ERROR`); safety finish reasons (`422 SAFETY_BLOCKED`); `express-rate-limit` (`429 RATE_LIMITED`); duplicate-submit lock; non-leaking `ErrorClassifier` envelopes. |
| **6. Regression Tests** | Full automated gate pipeline on every slice | Regressions across prior slices & LOC creep | Re-run all prior unit, integration, component, and security tests plus lint/format/typecheck on every commit. |
| **7. E2E System, Acceptance & Empirical Perf** | Local full-stack run on Windows PowerShell 5.1 | Real browser/proxy/disk integration & `NFR-01` latency | Full `F-01`–`F-08` acceptance walkthrough, browser reload persistence, empirical TTFC measurement (`≤ 3.0s` target on `gemini-3.5-flash-lite`), and clean-machine `.env.example` runbook verification. |

---

## 2. Test File ≤100 Physical LOC Modular Decomposition Rule

- **Uniform Cap:** Every handwritten `.test.ts` and `.test.tsx` file is bound by the exact same ESLint rule (`max-lines: ['error', { max: 100, skipBlankLines: false, skipComments: false }]`) and **`85–90` LOC proactive split trigger** as production source files (`ADR-006`).
- **Modular Splitting Pattern:** Never create monolithic test files. Split suites cleanly by behavior and reuse small shared helpers (`≤85–90` LOC each):
  - `server/tests/helpers/fake-ai-provider.ts` — Deterministic stub supporting streaming chunks, abort errors, JSON titles, and fault injection (`429`/`504`/`502`).
  - `server/tests/helpers/test-app.ts` — Wires Express `app.ts` with `:memory:` `node:sqlite`, isolated temp upload dir, and Fake `IAiProvider`.
  - Focused test modules: e.g., `conversations-crud.test.ts`, `stream-happy.test.ts`, `stream-abort.test.ts`, `regenerate-errors.test.ts`, `upload-security.test.ts`.

---

## 3. Mandatory Automated Gate Commands (Active from `Slice 0A [4.1]`)

| Command | Purpose | Blocking? |
|---|---|---|
| `npm run lint` | ESLint across `shared`, `server`, `client` (enforces `max-lines: 100`, strict TS, zero `any`, named exports). | **YES** |
| `npm run format:check` | Prettier check (`2` spaces, `'`, `;`, trailing commas `all`, width `100`, `lf`). | **YES** |
| `npm run typecheck` | `tsc --noEmit` across all 3 workspaces (`strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`). | **YES** |
| `npm test` | Runs all deterministic Vitest suites (Unit + `:memory:` Integration + Component + Security; **0 live API calls**). | **YES** |
| `npm run test:live` | Opt-in live Gemini API smoke suite (`$env:RUN_LIVE_API_TESTS='1'; npm run test:live` in PowerShell 5.1). | **Opt-In / Phase 7.3 Gate** |

---

## 4. Six-Point Per-Slice Blocking Definition of Done (DoD)

No vertical slice (`Slice 0A [4.1]` → `Slice F [6.3]`) may be marked complete until ALL 6 gates pass:

1. **Automated Quality Gates Green:** `npm run lint`, `npm run format:check`, `npm run typecheck`, and `npm test` all exit `0` with zero skipped/failing tests.
2. **Physical LOC & Ledger Integrity:** Every handwritten source, test, CSS, and config file is `≤100` physical LOC (proactively split at `85–90`), verified via `[System.IO.File]::ReadAllLines()`, and recorded accurately in [`docs/LOC_LEDGER.md`](LOC_LEDGER.md).
3. **Security & Secret Hygiene Clean:** Secret-pattern scan returns `0` matches across all tracked files, `.env` remains git-ignored, and all slice-relevant OWASP negative tests pass.
4. **RTM Traceability Synchronized:** Corresponding `FR-01`–`FR-14` and `NFR-01`–`NFR-08` rows in [`docs/RTM.md`](RTM.md) are updated with implemented file paths and passing test references.
5. **Living Docs & Atomic Commit Complete:** [`docs/TASK_CHECKLIST.md`](TASK_CHECKLIST.md), [`docs/PROMPT_LOG.md`](PROMPT_LOG.md), and [`docs/LOC_LEDGER.md`](LOC_LEDGER.md) are updated and committed atomically using Conventional Commits with clean `git status`.
6. **Review & User Gate Approval:** Concise completion report containing verbatim command outputs passes Gemini Review & User Gate before starting the next slice.
