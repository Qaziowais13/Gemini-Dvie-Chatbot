# Phase 7 Quality Assurance, Acceptance & Empirical Performance Report

**Date:** 2026-12-20  
**Evaluated Commits:** `47fa978` (initial `7.1`–`7.3` audit) → **`7.4` `DEF-001` remediation** (branch `main`, verified live & offline)  
**Environment:** Windows 11 (`NT 10.0.26300.0`), PowerShell `5.1.26100.9818`, Node.js `v24.14.1`, npm `11.11.0`, Git `2.56.0.windows.4`  
**Scope:** Sub-Parts `7.1` (Full Automated + Gated Live Suite), `7.2` (RTM Acceptance & OWASP/Boundary Audit), `7.3` (Empirical Performance & Bundle Breakdown), `7.4` (`DEF-001` Remediation & Re-Verification)

---

## 1. Executive QA Summary

| Dimension | Result | Evidence Summary |
|---|---|---|
| **Offline Automated Suite (`7.1` / `7.4`)** | **PASS** | **`87/87` offline Vitest tests** passed across `40` active test files (`5` live smoke tests skipped by default); `lint`, `format:check`, `typecheck`, and `build` all exited `0` with `0` warnings. |
| **Gated Live API Suite (`7.1` → `7.4`)** | **PASS (`5/5`)** | Initial `7.1` run passed `4/5` and caught `DEF-001`. Following `7.4` remediation, **all `5/5` sequential live tests passed** (`17.01s`), verifying all 3 Flash models, PNG/PDF multimodal, auto-title, SSE streaming, and thinking probe. |
| **Empirical Performance (`7.3`)** | **PASS (w/ Cold-Start Note)** | File-backed SQLite CRUD medians: `1.26 ms – 3.07 ms` (target `≤300 ms`). Live `models/gemini-3.5-flash-lite` SSE TTFC: 3-turn median **`2277.62 ms` (`2.28 s`)**, 4-run combined median **`2503.17 ms` (`2.50 s`)** (target `≤3.0 s`; 1 cold-start spike `4981.06 ms` observed). |
| **Security, Secret & LOC Hygiene** | **PASS** | `DOT_ENV_EXISTS=False`, `TRACKED_SECRET_MATCHES=0`, `CLIENT_DIST_SECRET_MATCHES=0`, `DANGEROUS_INNER_HTML_MATCHES=0`, `175/175` handwritten files `≤100` physical LOC (`0` violations). |
| **Defects Identified** | **`0 Open` (`1 Closed`)** | **`DEF-001`** (Medium) **`CLOSED (FIXED & RE-VERIFIED)`** in `7.4` via `MIN_THINKING_OUTPUT_TOKENS = 256` guard + unit test + `5/5` live proof. |
| **Manual Browser Verification** | **PENDING USER CHECK** | Interactive browser visual/A11y walkthrough checklist provided in Section 6 (no unverified manual checks marked passed). |

---

## 2. Sub-Part `7.1` / `7.4` — Automated & Gated Live Gate Results

| Gate Command | Scope | Result | Verbatim Summary (`7.4` Re-Verification) |
|---|---|---|---|
| `npm run lint` | ESLint across `shared/`, `server/`, `client/` (`max-lines: 100`, zero `any`, named exports) | **PASS** | `0` errors, `0` warnings |
| `npm run format:check` | Prettier LF formatting across workspace | **PASS** | `All matched files use Prettier code style!` |
| `npm run typecheck` | `tsc --noEmit` (`strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`) | **PASS** | `shared`, `server`, `client` clean |
| `npm test` (Offline) | `@gemini-clone/shared` (`1` file / `3` tests), `@gemini-clone/server` (`26` passed \| `5` skipped / `61` passed \| `5` skipped), `@gemini-clone/client` (`13` files / `23` tests) | **PASS** | **`87` passed \| `5` skipped (`40` active files, `0` failures)** |
| `npm run build` | `tsc -p tsconfig.build.json` (`shared`, `server`) + `vite build` (`client`) | **PASS** | `2572` modules transformed in `5.38s`, `0` chunk warnings |
| `npm run test:live --workspace=@gemini-clone/server` (`RUN_LIVE_API_TESTS=1`) | 5 sequential live Gemini Developer API smoke tests | **PASS (`5/5`)** | **`5 passed (5)` in `17.01s`** (`DEF-001` fixed & verified) |

### Gated Live Smoke Breakdown (`RUN_LIVE_API_TESTS=1` — `7.4` Re-Verification)

| Live Test File | Status | Duration | Observed Output |
|---|---:|---:|---|
| `server/tests/multimodal-live.smoke.test.ts` | **PASS** | `2585 ms` | PNG `1550ms -> Red`; PDF `1024ms -> AURORA-7319` |
| `server/tests/multi-model-live.smoke.test.ts` | **PASS (`DEF-001` CLOSED)** | `4924 ms` | Auto-title PASS (`"SQLite WAL Mode Concurrent Reads Explained"`, `1369ms`); `models/gemini-3.5-flash-lite` OK (`1265ms`); `models/gemini-3-flash-preview` OK (`1400ms`, under strict `maxOutputTokens: 32`); `models/gemini-3.1-flash-lite` OK (`883ms`). |
| `server/tests/gemini-live.smoke.test.ts` | **PASS** | `1905 ms` | Streamed visible text + `tokenCount` on `models/gemini-3.5-flash-lite` |
| `server/tests/chat-live.smoke.test.ts` | **PASS** | `1193 ms` | Streamed `meta -> delta* -> done` & persisted to `:memory:` SQLite |
| `server/tests/thinking-live.smoke.test.ts` | **PASS** | `3874 ms` | `models/gemini-3-flash-preview` `thoughtChars=0`, `answerChars=1179` (exact answer `48`). Honest note: upstream thought emission is model-decided (`281` chars in `6.4` vs `0` here). |

---

## 3. Sub-Part `7.3` — Empirical Performance & Bundle Breakdown

All runtime probes ran in-memory against compiled `server/dist/bootstrap.js` with temporary file-backed SQLite (WAL) databases in `os.tmpdir()`, verified deleted afterwards (`TEMP_CLEANED=true` on every probe; `0` workspace artifacts left behind).

### 3.1 Local File-Backed SQLite CRUD Round-Trips (`5` Iterations Each)

| Operation & Endpoint | HTTP | Samples (ms) | Median (ms) | Max (ms) | Target | Result |
|---|---:|---|---:|---:|---:|---|
| Create — `POST /api/v1/conversations` | `201` | `55.83, 3.17, 3.07, 2.46, 2.57` | **`3.07`** | `55.83` *(cold)* | `≤ 300 ms` | **PASS** |
| List — `GET /api/v1/conversations` | `200` | `9.37, 1.67, 1.26, 1.06, 1.00` | **`1.26`** | `9.37` | `≤ 300 ms` | **PASS** |
| Read — `GET /api/v1/conversations/:id` | `200` | `3.83, 2.14, 1.07, 1.28, 0.89` | **`1.28`** | `3.83` | `≤ 300 ms` | **PASS** |
| Update — `PATCH /api/v1/conversations/:id` | `200` | `4.20, 3.31, 2.33, 2.46, 2.45` | **`2.46`** | `4.20` | `≤ 300 ms` | **PASS** |
| Delete — `DELETE /api/v1/conversations/:id` | `204` | `3.49, 2.88, 1.87, 2.11, 1.70` | **`2.11`** | `3.49` | `≤ 300 ms` | **PASS** |

### 3.2 Live SSE Streaming TTFC & Total Duration (`models/gemini-3.5-flash-lite`)

| Run | HTTP | Local `meta` (ms) | **TTFC / First `delta` (ms)** | Total Stream (ms) | `delta` Chunks | Output Chars | Notes |
|---|---:|---:|---:|---:|---:|---:|---|
| Cold-Start Turn 1 (Single-Shot) | `200` | `19.29` | `4981.06` | `7239.47` | `5` | `643` | Includes cold TLS/upstream spike + Turn-1 auto-title (`"Why TypeScript Strict Mode Improves Reliability"`) |
| 3-Turn Run — Turn 1 | `200` | `16.07` | `2728.72` | `5068.69` | `6` | `544` | Includes Turn-1 auto-title before `done` |
| 3-Turn Run — Turn 2 | `200` | `6.15` | `1575.84` | `1814.85` | `4` | `285` | Warm follow-up turn |
| 3-Turn Run — Turn 3 | `200` | `5.45` | `2277.62` | `2489.14` | `4` | `284` | Warm follow-up turn |
| **3-Turn Median** | `200` | `6.15` | **`2277.62` (`2.28 s`)** | **`2489.14`** | `4` | — | **PASS vs. `NFR-01` target (`Median TTFC ≤ 3.0 s`)** |
| **All-4 Combined Median** | `200` | `11.11` | **`2503.17` (`2.50 s`)** | **`3778.92`** | `4.5` | — | **PASS (`≤ 3.0 s`)**; local server SSE overhead is `<20 ms`, upstream dominates latency |

### 3.3 Production Vite Bundle Breakdown (`client/dist/` — `npm run build`)

| Output Asset | Raw Size | Gzip Size | Notes |
|---|---:|---:|---|
| `dist/index.html` | `0.74 kB` | `0.35 kB` | Entry HTML |
| `dist/assets/index-CXaRBF7N.css` | `15.42 kB` | `3.78 kB` | Complete modular Light/Dark CSS |
| `dist/assets/vendor-icons-CZzz8MWP.js` | `7.97 kB` | `3.35 kB` | `lucide-react` icons |
| `dist/assets/index-DH9i6zys.js` | `33.70 kB` | `11.35 kB` | Application React/TS code |
| `dist/assets/vendor-highlight-BUeM14Ra.js` | `83.12 kB` | `26.89 kB` | `highlight.js/lib/core` (selective languages) |
| `dist/assets/vendor-markdown-DCQlRX83.js` | `173.16 kB` | `52.77 kB` | `react-markdown` + `remark-gfm` + `rehype-sanitize` |
| `dist/assets/vendor-react-BCaoD2OB.js` | `221.81 kB` | `69.00 kB` | `react` + `react-dom` |
| **Total JS + CSS** | **`535.18 kB`** | **`167.14 kB`** | **PASS (`0` `>500 kB` chunk warnings; largest chunk `221.81 kB` raw)** |

---

## 4. Sub-Part `7.2` — Honest `FR` / `NFR` Acceptance & Traceability Matrix

| Req ID | Canonical SRS Summary | Automated / Live Evidence | Current QA Status |
|---|---|---|---|
| `FR-01` | Submit text prompt & render Gemini reply | `chat-stream.api.test.ts`, `chat-live.smoke.test.ts`, `gemini-live.smoke.test.ts`, `composer-and-theme.test.tsx`, live TTFC probe | **PASS (Automated + Live)** |
| `FR-02` | Preserve ordered multi-turn context (`≤20` turns, excl. `error`) | `context-assembler.unit.test.ts`, `message-repo.unit.test.ts`, `chat-stream.api.test.ts`, live 3-turn probe | **PASS (Automated + Live)** |
| `FR-03` | Real-time incremental `POST` SSE streaming | `sse-writer.unit.test.ts`, `sse-client.unit.test.ts`, `chat-stream.api.test.ts`, live 4-run SSE probe (`4–6` chunks) | **PASS (Automated + Live)** |
| `FR-04` | Stop/Abort in-flight generation (`status='stopped'`) | `stream-abort.unit.test.ts`, `use-chat-stream.ts` + `PromptComposer.tsx` | **PASS (Automated); Manual browser stop check pending** |
| `FR-05` | Conversation CRUD & Regenerate (`node:sqlite`) | `conversation-repo.unit.test.ts`, `conversations.api.test.ts`, `regenerate.api.test.ts`, `sidebar-crud.test.tsx`, empirical CRUD probe | **PASS (Automated); Manual browser check pending** |
| `FR-06` | Turn-1 auto-titling + deterministic fallback | `title-service.unit.test.ts`, `auto-title.api.test.ts`, `live-title-sync.test.tsx`, live title (`1103ms`) & live TTFC probe | **PASS (Automated + Live)** *(see Drift Note #2)* |
| `FR-07` | Image uploads (`PNG`/`JPEG`/`WebP`), preview & `inlineData` | `file-validator.unit.test.ts`, `multimodal-upload.api.test.ts`, `attachments-ui.test.tsx`, `multimodal-live.smoke.test.ts` (PNG `Red`) | **PASS (Automated + Live); Manual drag-drop check pending** |
| `FR-08` | PDF uploads (`application/pdf`) & extraction | `file-validator.unit.test.ts`, `multimodal-upload.api.test.ts`, `attachments-ui.test.tsx`, `multimodal-live.smoke.test.ts` (PDF `AURORA-7319`) | **PASS (Automated + Live); Manual browser check pending** |
| `FR-09` | Client & server MIME/magic-byte/size/count validation | `file-guards.test.ts`, `file-validator.unit.test.ts`, `upload-store.unit.test.ts`, `multimodal-upload.api.test.ts` (`400`/`413`, zero orphans) | **PASS (Automated)** *(see Drift Note #3)* |
| `FR-10` | Dynamic selector restricted to 3 verified Flash models | `model-registry.unit.test.ts`, `models.api.test.ts`, `model-selector.test.tsx`, `live-title-sync.test.tsx`, `multi-model-live.smoke.test.ts` (all 3 Flash models OK in `7.4`) | **PASS (Automated + Live)** |
| `FR-11` | Capability notes & block `404`/`429` deprecated/Pro models | `model-registry.unit.test.ts`, `models.api.test.ts`, `edge-resilience.api.test.ts` (`400 VALIDATION_ERROR` on `2.5-flash` & `pro-latest`) | **PASS (Automated)** |
| `FR-12` | Sanitized Markdown, highlight, copy, regenerate, thought isolation (`F-09`) | `markdown-sanitizer.test.tsx`, `code-block.test.tsx`, `chunk-filter.unit.test.ts`, `thinking-stream.api.test.ts`, `thinking-accordion.test.tsx`, `thinking-live.smoke.test.ts` | **PASS (Automated + Live); Manual visual check pending** |
| `FR-13` | Responsive Gemini shell, sidebar, starter prompts, Light/Dark theme | `scaffold.test.tsx`, `composer-and-theme.test.tsx`, `sidebar-crud.test.tsx`, zero-warning `vite build` | **AUTOMATED PASS; Manual `1280px`/`375px` & theme check pending** |
| `FR-14` | Server-only proxy, rate limits & normalized error recovery | `health.api.test.ts`, `error-classifier.unit.test.ts`, `rate-limiter.api.test.ts`, `edge-resilience.api.test.ts`, `error-banner.test.tsx`, `error-recovery.test.tsx` | **PASS (Automated)** |
| `NFR-01` | Performance Efficiency (CRUD `≤300ms`, Median TTFC `≤3.0s`) | CRUD medians `1.26–3.07 ms`; 3-turn median TTFC `2.28 s` (`4`-run median `2.50 s`, cold outlier `4.98 s`) | **PASS (Empirical; cold-start variance noted)** |
| `NFR-02` | Security (Secrets, XSS, SQLi, Path Traversal, Magic Bytes, Headers) | `logger.unit.test.ts`, `conversation-repo.unit.test.ts` (SQLi), `upload-store.unit.test.ts` (`../`), `markdown-sanitizer.test.tsx`, `edge-resilience.api.test.ts`, secret scan `0` | **PASS (Automated + Scan)** |
| `NFR-03` | Reliability (Timeouts, `429`/`422`/`504`, Abort, Duplicate Lock, Retry) | `error-classifier.unit.test.ts`, `stream-abort.unit.test.ts`, `edge-resilience.api.test.ts`, `error-recovery.test.tsx`, `title-service.unit.test.ts` | **PASS (Automated)** |
| `NFR-04` | Maintainability (`≤100` LOC, Strict TS, ESLint, Prettier) | `lint`, `format:check`, `typecheck` PASS; `175/175` handwritten files `≤100` physical LOC (`0` violations) | **PASS (Automated)** |
| `NFR-05` | Usability & A11y (Keyboard, ARIA, Responsive) | `composer-and-theme.test.tsx`, `sidebar-crud.test.tsx`, `thinking-accordion.test.tsx` (`aria-expanded`), `error-recovery.test.tsx` | **AUTOMATED PASS; Manual browser A11y check pending** |
| `NFR-06` | Compatibility (Windows PowerShell 5.1, Node 24, path spaces, browsers) | Full build/tests/probes verified on Windows PowerShell 5.1 in `...\gemini clone` path space; `.gitattributes` LF | **PARTIAL — Live browser compatibility pending user check & `9.2` runbook** |
| `NFR-07` | Testability (Automated Vitest Suite) | `87` offline tests + `5/5` opt-in live smoke tests passing across `shared`, `server`, `client` | **PASS (Offline `87/87` + Live `5/5`)** |
| `NFR-08` | Functional Suitability (100% Bidirectional RTM Closure) | All `FR-01`–`FR-14` & `NFR-01`–`NFR-08` traced; `F-09` built, `F-10`/`F-11` deferred; `DEF-001` closed | **IN PROGRESS (Pending manual browser check & Phase 8/9 closure)** |

---

## 5. Documentation & Numbering Drift Notes (Tracked for Phase 9 Reconciliation)

1. **`docs/SRS.md` ↔ `docs/RTM.md` vs. Phase 6–7 Prompt Cross-References:** `docs/SRS.md` and `docs/RTM.md` are **internally consistent** (`FR-06` = Auto-Titling, `FR-10` = Model Selector, `NFR-01` = Performance Efficiency, `NFR-02` = Security, `NFR-05` = Usability). Several Phase 6–7 task prompts informally referenced Auto-Titling as `FR-07`, Model Selector as `FR-12`, Performance as `NFR-02`, and Security as `NFR-05`. Reconcile all prompt/doc cross-references to canonical SRS IDs in Phase 9 (`9.1`/`9.4`).
2. **`FR-06` Implementation Method Wording (`docs/SRS.md`):** `docs/SRS.md` line 30 states schema-constrained JSON (`responseSchema`) for auto-titling, whereas approved `4.3`/`6.1` implemented system-prompted plain-text generation (`maxOutputTokens: 32`) + deterministic sanitization (`≤60` chars) + `429`/timeout fallback (lower latency/token overhead). Update `docs/SRS.md` & `docs/RTM.md` wording in Phase 9 to reflect the approved ADR/implementation.
3. **`docs/TEST_PLAN.md` Line 15 HTTP Status Drift:** `docs/TEST_PLAN.md` line 15 cites HTTP `422` for magic-byte mismatch and unlisted model IDs, whereas `docs/API_CONTRACTS.md` and the verified backend return `400 INVALID_FILE` and `400 VALIDATION_ERROR` (reserving `422` for `SAFETY_BLOCKED`). Sync `docs/TEST_PLAN.md` in Phase 9.
4. **Checklist Sub-Part Count (`docs/TASK_CHECKLIST.md`):** Phase 7–9 checklist rows should be reconciled with the final Phase 8/9 closure gates (`7.4` defect fix + manual acceptance gate, `9.1`–`9.4` final docs/runbook/rehearsal).

---

## 6. Manual Browser Verification Checklist (For User Walkthrough)

Start backend (`npm run dev:server`) and frontend (`npm run dev:client`) with `GEMINI_API_KEY` set in PowerShell environment, open `http://localhost:5173`, and verify:

- [ ] **Responsive Layout (`1280px` & `375px`):** Desktop sidebar docks cleanly alongside chat viewport; mobile `375px` viewport collapses sidebar into toggleable slide-over drawer with zero horizontal overflow.
- [ ] **Light / Dark Theme Persistence:** Clicking `ThemeToggle` switches theme tokens cleanly (including Markdown, code blocks, model selector, and Thinking accordion) and persists after full browser reload (`F5`).
- [ ] **Sidebar CRUD & Reload Persistence:** Create new chat, send a Turn-1 prompt and observe live auto-title update in sidebar + TopBar, inline rename (`Enter` saves, `Esc` cancels), reload browser to confirm SQLite persistence, and delete via `ConfirmDialog`.
- [ ] **Multimodal Drag-and-Drop / Paste (PNG & PDF):** Drag-and-drop (or click attach / paste) a PNG and a PDF, verify image thumbnail & PDF chip preview + `×` remove button, send message, verify attachment pills render in user bubble and Gemini answers accurately about both files.
- [ ] **Live Streaming & Stop Mid-Stream:** Ask for a 10-point detailed explanation, click **Stop** mid-stream, confirm streaming halts immediately, partial text stays visible with `stopped` indicator, and persists across reload.
- [ ] **Regenerate Latest Assistant Reply:** Click **Regenerate** on the latest assistant message and verify the prior reply is replaced cleanly by a fresh streamed response.
- [ ] **`F-09` Thinking Summary Accordion (`models/gemini-3-flash-preview`):** Switch `ModelSelector` to `Gemini 3 Flash Preview`, send a multi-step reasoning prompt; when thought summary arrives, confirm **"Thought process"** renders **collapsed by default**, expands/collapses cleanly on click, and never leaks thoughts into normal Markdown.
- [ ] **Markdown & Code Block Copy:** Request a response containing a GFM table and a fenced TypeScript code block; verify clean table/syntax rendering and 1-click **Copy** button showing `"Copied!"` and placing exact code onto clipboard.

---

## 7. Defect Log

**Summary:** `0 Open` (`0 Critical` | `0 High` | `0 Medium` | `0 Low`) — `1 Closed` (`DEF-001`)

### `DEF-001` — `multi-model-live.smoke.test.ts` Fails on `models/gemini-3-flash-preview` Under `maxOutputTokens: 32`
- **Severity:** Medium (Live QA smoke test failure; zero impact on normal interactive chat turns where `maxOutputTokens` is unset)
- **Status:** **`CLOSED (FIXED & RE-VERIFIED)`** in Sub-Part `7.4`
- **Affected Files:** `server/src/ai/gemini-request-builder.ts` (fixed), `server/tests/gemini-request-builder.unit.test.ts` (added regression test), `server/tests/multi-model-live.smoke.test.ts` (kept strict at `maxOutputTokens: 32` as live proof)
- **Root Cause:** In `6.4` (`Slice G`), `buildGenerateStreamConfig` attached `thinkingConfig: { includeThoughts: true }` unconditionally for `models/gemini-3-flash-preview`. When `multi-model-live.smoke.test.ts` passed `maxOutputTokens: 32`, thinking tokens exhausted the `32`-token output ceiling before emitting visible `deltaText`, failing `expect(assembled.trim().length).toBeGreaterThan(0)` and halting the loop before `models/gemini-3.1-flash-lite`.
- **Resolution Implemented (`7.4`):** Guarded `thinkingConfig: { includeThoughts: true }` in `server/src/ai/gemini-request-builder.ts` behind `THINKING_SUMMARY_MODELS.has(modelId) && (request.maxOutputTokens === undefined || request.maxOutputTokens >= MIN_THINKING_OUTPUT_TOKENS)` (`MIN_THINKING_OUTPUT_TOKENS = 256`), preserving default chat thinking summaries while protecting low-budget callers. Added `server/tests/gemini-request-builder.unit.test.ts` (`3` deterministic unit tests).
- **Re-Verification Proof (`7.4`):** All offline gates green (`87/87` tests across `40` files, `lint`, `format:check`, `typecheck`, `build`) AND full sequential live smoke suite (`RUN_LIVE_API_TESTS=1`) passed **`5 passed (5)`** in `17.01s`, with unmodified `multi-model-live.smoke.test.ts` (`maxOutputTokens: 32`) passing across all 3 verified models (`gemini-3.5-flash-lite` `1265ms`, `gemini-3-flash-preview` `1400ms`, `gemini-3.1-flash-lite` `883ms`).
