# Phase 8 Security, Supply-Chain & Maintainability Audit Report

**Date:** 2026-12-20  
**Evaluated Commit:** `0516769` (branch `main`, clean working tree — `0` source, test, config, or lockfile changes)  
**Scope:** Sub-Part `8.1` (OWASP Top 10 / ASVS 7-Boundary Audit, Git History Secret Scan, Read-Only `npm audit` Triage) & Sub-Part `8.2` (Certified Project-Wide 100 Physical LOC Audit, 12 Mandatory Coding Standards & Circular Import Audit)

---

## 1. Executive Verdict

| Audit Domain | Verdict | Findings Summary |
|---|---|---|
| **First-Party Code Security (`shared/`, `server/`, `client/`)** | **PASS** | **`0 Critical` \| `0 High` \| `0 Medium` \| `1 Low/Info`** (`TB-6` note: duplicate-submit lock is enforced client-side via `inFlightRef` + server `express-rate-limit`; server-side per-conversation mutex is deferred for single-user local scope). |
| **Secret Hygiene (Git History + HEAD + `client/dist/`)** | **PASS** | **`0` real secrets** across full `git log -p --all`, all `192` tracked files, and all `7` built `client/dist/` assets; `DOT_ENV_EXISTS=false`. (`1` synthetic unit-test fixture `'Bearer top-secret-jwt-value'` verified in `server/tests/logger.unit.test.ts:12`.) |
| **Static Hygiene & Circular Imports** | **PASS** | `0` `dangerouslySetInnerHTML`, `0` `console.*` in `*/src/**`, `0` explicit `any`, `0` default exports in `*/src/**`, `0` `VITE_*` secret prefixes, `0` `stored_name` client leaks, `0` user-controlled SQL interpolations, **`0` circular imports**. |
| **Supply-Chain (`npm audit`, Read-Only)** | **TRIAGED (ACCEPTABLE FOR LOCAL SCOPE)** | **Production (`--omit=dev`):** `0 Critical`, `2 High` (`zod@3.25.76` mitigated by `1mb` JSON cap & scalar schemas), `2 Moderate` (`uuid@9.0.1` via `gaxios` — unreachable `v3/v5/v6` path). **Dev-Only (`vitest@3.2.7`):** `2 Critical` (`tinypool@1.1.1`) + `1 Moderate` (`@vitest/mocker@3.2.7`) — **zero runtime/bundle exposure**. |
| **Certified 100 Physical LOC & Ledger Audit (`8.2`)** | **CERTIFIED PASS** | **`175/175`** handwritten source/test/config files `≤100` physical LOC (`0` violations; max `100` LOC); `0` ledger mismatches; `package-lock.json` (`8267` LOC) is the **sole** non-doc file `>100` LOC (prior-approved Gate `3.4`/`5.2`). |

---

## 2. Full Git History, HEAD & `client/dist/` Secret Scan Evidence

| Scan Surface | Files / Scope Scanned | Raw Pattern Matches | Real Secrets Found | Verification Notes |
|---|---|---:|---:|---|
| Local Workspace `.env` Check | Workspace root | `DOT_ENV_EXISTS=false` | `0` | `.env` absent; git-ignored via `.gitignore` (`git check-ignore -v .env` verified in `1.5`). |
| Full Git History (`git log -p --all`) | Entire commit history (`2d38804` → `0516769`) | `1` *(synthetic fixture)* | **`0`** | Single regex match is synthetic test string `'Bearer top-secret-jwt-value'` in `server/tests/logger.unit.test.ts:12` testing `redactSecrets()`. |
| Current HEAD Tracked Files (`git ls-files`) | `192` tracked files | `1` *(synthetic fixture)* | **`0`** | Same verified synthetic fixture in `server/tests/logger.unit.test.ts:12`; `0` `AIza...`, `0` private keys, `0` non-placeholder `GEMINI_API_KEY`. |
| Production Client Bundle (`client/dist/`) | `7` compiled assets (HTML, CSS, JS) | `0` | **`0`** | Zero API keys, bearer tokens, or `VITE_*` secret prefixes bundled into browser assets. |

---

## 3. Seven-Boundary OWASP Top 10 / ASVS Verification Matrix

| Boundary | OWASP Ref | Verified First-Party Implementation Evidence | Automated Test Proof | Status |
|---|---|---|---|---|
| **TB-1: Secret Isolation** | A02 / A07 | `server/src/config/env.ts` (`loadEnv`, `requireGeminiApiKey`), `server/src/config/redact.ts` + `logger.ts` (redacts `GEMINI_API_KEY`, `x-goog-api-key`, `authorization`, `AIza...`, `?key=`), `server/src/ai/gemini-provider.ts` (`@google/genai` server-only), `.gitignore`, `.env.example` (`<GEMINI_API_KEY>`). Zero `VITE_*KEY/SECRET/TOKEN` references. | `env.unit.test.ts`, `logger.unit.test.ts`, Git/HEAD/dist secret scans (`0` real hits) | **PASS** |
| **TB-2: Client Markdown XSS** | A03 / A05 | `client/src/utils/markdown-sanitizer.ts` (`SAFE_MARKDOWN_SCHEMA` via `rehype-sanitize`: blocks `script`, `iframe`, `style`, `object`, `embed`, `form`, `input`; restricts `href` to `http`/`https`/`mailto` and `src` to `http`/`https`), `client/src/components/chat/MarkdownRenderer.tsx`, `client/src/components/chat/CodeBlock.tsx` (`highlight.js/lib/core` AST-to-React nodes — **0** `dangerouslySetInnerHTML`), `client/src/components/chat/ThinkingAccordion.tsx` (plain text). | `markdown-sanitizer.test.tsx`, `code-block.test.tsx`, `thinking-accordion.test.tsx`, static scan (`0` `dangerouslySetInnerHTML`) | **PASS** |
| **TB-3: SQL Injection** | A03 | `server/src/db/database.ts` (`PRAGMA foreign_keys = ON`, `WAL`), `server/src/db/schema.ts` (`CHECK` constraints & `ON DELETE CASCADE`), `server/src/repositories/conversation-repo.ts`, `message-repo.ts`, `attachment-repo.ts` (**100%** runtime values bound via `?` prepared statements; template literals interpolate only static module constants `SELECT_COLS`/`COLS` and generated `'?, ?'` placeholders — **0** user-controlled SQL interpolation). | `conversation-repo.unit.test.ts` (SQLi payload stored literally), `message-repo.unit.test.ts`, static SQL audit | **PASS** |
| **TB-4: File Upload & Path Traversal** | A01 / A04 / A08 | `server/src/storage/magic-bytes.ts` (PNG/JPEG/WebP/PDF signatures), `server/src/storage/file-validator.ts` (`≤10 MB`, `≤3` files, MIME + extension + magic-byte match, `sanitizeDisplayName`), `server/src/middleware/upload-middleware.ts` (`multer.memoryStorage`), `server/src/storage/upload-store.ts` (`<randomUUID()>.<safeExt>`, `resolveSafePath` blocking `\0`/`/`/`\`/`..` & root escape), `server/src/services/attachment-loader.ts` + `conversation-service.ts` (rollback + cascade unlink), `server/src/repositories/row-mappers.ts` & `shared/src/models.ts` (**0** `stored_name` exposure in client DTOs). | `file-validator.unit.test.ts`, `upload-store.unit.test.ts`, `multimodal-upload.api.test.ts`, `file-guards.test.ts`, static `stored_name` scan (`0` hits) | **PASS** |
| **TB-5: Input & Model Allow-List** | A04 / A05 | `server/src/controllers/conversation-controller.ts` & `chat-controller.ts` (Zod UUID params, trimmed title `1–60` chars, prompt `1–32000` chars), `server/src/ai/model-registry.ts` (`assertAllowedModel` restricting exclusively to 3 verified Free-Tier Flash IDs, returning `400 VALIDATION_ERROR` on `gemini-2.5-flash`, `gemini-pro-latest`, or unknown IDs). *(Doc wording note: `SECURITY_AND_CONVENTIONS.md` mentions `422`; `API_CONTRACTS.md` & backend use `400` — queued for Phase 9 sync.)* | `model-registry.unit.test.ts`, `models.api.test.ts`, `chat-stream-validation.api.test.ts`, `edge-resilience.api.test.ts` | **PASS** |
| **TB-6: Rate Limiting & Duplicate Lock** | A04 | `server/src/middleware/rate-limiter.ts` (`express-rate-limit`: `120/60s` general skipping `/health`, `15/60s` on `/messages/stream` & `/regenerate`, standardized `429 RATE_LIMITED`), `client/src/hooks/use-chat-stream.ts` (`inFlightRef` synchronous duplicate-submit lock) & `PromptComposer.tsx` (disabled submit while streaming). *(Low/Info observation: server-side per-conversation in-flight mutex not implemented; acceptable for single-user local app, noted for future multi-user scaling.)* | `rate-limiter.api.test.ts`, `error-recovery.test.tsx` | **PASS (1 Low/Info Note)** |
| **TB-7: Edge Hardening, Timeouts & Error Hygiene** | A05 / A09 / A10 | `server/src/app.ts` (`app.disable('x-powered-by')`, `helmet()`, strict `cors({ origin: env.CLIENT_ORIGIN })`, `express.json({ limit: '1mb' })`), `server/src/ai/gemini-request-builder.ts` (`AbortSignal.timeout(30000)` combined with caller abort), `server/src/errors/error-classifier.ts` + `upstream-error-matcher.ts` + `error-middleware.ts` (normalized `{ error: { code, message, retryable } }`, zero stack/path/secret leaks). | `health.api.test.ts`, `error-classifier.unit.test.ts`, `edge-resilience.api.test.ts`, `stream-abort.unit.test.ts` | **PASS** |

---

## 4. Transitive `npm audit` Supply-Chain Triage (Read-Only)

Executed strictly read-only (`npm audit --omit=dev` & `npm audit`; `npm audit fix --force` was **NOT** run).

| Package (Locked Version) | Advisory ID(s) | Severity | Dependency Path | Scope | Real Exploitability (Single-User Local App) | Remediation Recommendation |
|---|---|---|---|---|---|---|
| `zod` (`3.25.76`) | `GHSA-mrhx-c7xc-m3w5` | **High** | Direct (`@gemini-clone/server`) & transitive (`@google/genai@0.14.1`) | **Runtime (`dev=false`)** | **Low / Mitigated at Edge.** Advisory affects oversized constrained collections (`z.array`/`z.set`/`z.map`). All first-party schemas validate flat scalar objects only, JSON bodies are hard-capped at `1 MB` (`app.ts:37`), and requests are rate-limited on localhost. | Do **NOT** `--force` (`zod@4.6.7` is a breaking major upgrade incompatible with `@google/genai@0.14.1`). Upgrade `@google/genai` + `zod` v4 together in post-submission maintenance. |
| `uuid` (`9.0.1`) | `GHSA-w5hq-g745-h8pq` | **Moderate** | Transitive (`@google/genai@0.14.1` → `google-auth-library` → `gaxios@6.7.1` → `uuid@9.0.1`) | **Runtime (`dev=false`)** | **Not Exploitable / Unreachable.** Missing bounds check in `uuid` `v3`/`v5`/`v6` with external `buf`. First-party code exclusively uses Node.js `node:crypto` `randomUUID()` (`v4`); `gaxios` never passes attacker buffers to `v3`/`v5`/`v6`. | Non-breaking transitive fix exists (`npm audit fix`), intentionally not executed during read-only Phase 8 audit; safe to apply only in an explicit dependency-maintenance task. |
| `tinypool` (`1.1.1`) | `GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr` | **Critical** | Transitive (`vitest@3.2.7` → `tinypool@1.1.1`) | **Dev-Only (`dev=true`)** | **Not Exploitable in Production (`0` runtime exposure).** Test-runner worker pool used solely during local `vitest` execution; never bundled in `client/dist/` or imported by `server/dist/`. | Do **NOT** `--force` (forces breaking `vitest@5.1.2` upgrade). Plan major `vitest` refresh post-submission. |
| `@vitest/mocker` (`3.2.7`) | `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` | **Moderate** | Transitive (`vitest@3.2.7` → `@vitest/mocker@3.2.7`) | **Dev-Only (`dev=true`)** | **Not Exploitable in Production (`0` runtime exposure).** Strictly `devDependency` for unit tests; never exposed to network traffic or shipped in production builds. | Upgrade alongside `vitest` in post-submission tooling maintenance. |

*Summary Counts:* `npm audit --omit=dev` → `4` affected graph nodes (`2 moderate`, `2 high`, `0 critical`); `npm audit` (all) → `7` affected graph nodes (`3 moderate`, `2 high`, `2 critical`).

---

## 5. Sub-Part `8.2` — Certified Physical LOC, Circular Imports & 12 Coding Standards Audit

### 5.1 Certified Physical LOC Audit Summary
- **Total Tracked Files (Pre-Audit HEAD `0516769`):** `192` (`106` handwritten source, `49` test source, `20` config, `1` generated lockfile, `16` documentation)
- **Handwritten Source / Test / Config Files Checked:** **`175`** — **`100%` strictly `≤100` physical lines (`0` violations)**
- **Ledger Mismatches vs. `docs/LOC_LEDGER.md`:** **`0`**
- **Sole Non-Documentation File `>100` Physical LOC:** `package-lock.json` (`8267` LOC — prior user-approved generated exception under Gate `3.4` & Gate `5.2`)
- **Circular Import Graph Check (`shared/src/`, `server/src/`, `client/src/`):** **`0` cycles detected** across all relative ESM import edges

### 5.2 Top 5 Largest Handwritten Files (Transparency Audit)

| Rank | File Path | Category | Physical LOC | Cap (`≤100`) |
|---:|---|---|---:|---|
| 1 | `server/src/storage/file-validator.ts` | `handwritten source` | `100` | **PASS (`≤100`)** |
| 2 | `client/src/components/composer/PromptComposer.tsx` | `handwritten source` | `98` | **PASS (`≤100`)** |
| 3 | `client/src/styles/attachments.css` | `handwritten source` | `98` | **PASS (`≤100`)** |
| 4 | `client/src/hooks/use-chat-stream.ts` | `handwritten source` | `97` | **PASS (`≤100`)** |
| 5 | `client/tests/error-recovery.test.tsx` | `test source` | `97` | **PASS (`≤100`)** |

### 5.3 Twelve Mandatory Coding & Governance Standards Verification Matrix

| # | Mandatory Standard | Verification Evidence | Status |
|---|---|---|---|
| 1 | **100 Physical LOC Hard Cap** | `175/175` handwritten files `≤100` LOC (`0` violations); ESLint `max-lines: 100` (`skipBlankLines: false, skipComments: false`) active & passing. | **PASS** |
| 2 | **Strict TypeScript (`strict`, zero `any`)** | `tsconfig.base.json` enforces `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`; `npm run typecheck` PASS; `0` explicit `any` across `src/` & `tests/`. | **PASS** |
| 3 | **ESM & Named Exports Only** | `"type": "module"` across all workspaces; static scan confirms `0` `export default` in `(shared|server|client)/src/**`. | **PASS** |
| 4 | **Consistent Naming (`kebab-case.ts`, `PascalCase.tsx`, `I`-Ports)** | All server/shared/hook/service modules use `kebab-case.ts`, React UI components use `PascalCase.tsx`, ports use `IAiProvider`, `IConversationRepo`, `IMessageRepo`, `IAttachmentRepo`, `IUploadStore`, `ILogger`, `ISseWriter`. | **PASS** |
| 5 | **Prettier LF & `.gitattributes`** | `.prettierrc` + `.gitattributes` (`eol=lf`) enforced; `npm run format:check` PASS (`All matched files use Prettier code style!`). | **PASS** |
| 6 | **Acyclic Layered Architecture** | Strict `routes → controllers → services → repositories/ai/storage → db/errors/config` layering; automated DFS scan confirms `0` circular imports. | **PASS** |
| 7 | **Zero Raw `console.log` in Production Source** | Static scan confirms `0` `console.log`/`warn`/`error`/`info`/`debug` calls across `(shared|server|client)/src/**`; structured redacting `createLogger()` used exclusively. | **PASS** |
| 8 | **Secret Hygiene & Protected `.gitignore`** | `DOT_ENV_EXISTS=false`, `0` real secrets in full Git history, HEAD, or `client/dist/`; `.env` git-ignored; `.env.example` uses `<GEMINI_API_KEY>` placeholder only. | **PASS** |
| 9 | **Defensive Validation & Non-Leaking Errors** | Edge Zod schemas + `model-registry.ts` allow-list + `magic-bytes.ts` + centralized `ErrorClassifier` returning `{ error: { code, message, retryable } }` with zero stack/secret leakage. | **PASS** |
| 10 | **Modular Automated Testing (`≤100` LOC Tests)** | `87/87` offline Vitest tests (`40` files) + `5/5` gated live smoke tests (`RUN_LIVE_API_TESTS=1`) all passing; every test file `≤100` physical LOC. | **PASS** |
| 11 | **Windows PowerShell 5.1 & Path-Space Safety** | Every command verified under PowerShell 5.1 (`;` chaining, quoted paths) inside `...\gemini clone` path space; zero broken build/test scripts. | **PASS** |
| 12 | **Atomic Conventional Commits & Living Docs Sync** | Clean linear `main` history using Conventional Commits (`chore`, `docs`, `feat`, `fix`), synchronized `TASK_CHECKLIST.md`, `PROMPT_LOG.md`, `RTM.md`, `LOC_LEDGER.md`, `QA_REPORT.md`, and `SECURITY_AUDIT.md`. | **PASS** |
