# Gemini Clone — Greenfield Google Gemini Replication

**Academic Context:** University Software Construction & Development (SCD) — 20 Marks  
**Current Status:** `Phase 3 — Sub-Part 3.4` (`1.1`–`3.3` Approved & Achieved; `3.4` In Progress — Build Authorization Prep)  
**Repository State:** Phase 1–3 governance, architecture, modular blueprint, vertical-slice plan & test plan synced (**zero `package.json`, zero `.gitattributes`, zero installed packages, and zero source/test code yet**; scaffolding starts in `4.1` only after Phase 3 Exit Gate approval).

---

## 1. Three-Way Operating Role Model

| Role                    | Responsibility                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Gemini Advisory**     | Requirements governance, architecture & test-plan review, and phase-gate sign-off.                                         |
| **Antigravity Builder** | Disciplined local execution, live verification, Git hygiene, living docs sync, and Phase 4+ vertical-slice implementation. |
| **Gemini API Runtime**  | Live Google Gemini Developer API (`v1beta` Free Tier) execution backend (`x-goog-api-key` header authentication).          |

---

## 2. Approved Stack & Architecture Baseline (`ADR-001`–`ADR-006`)

- **Frozen Stack (`ADR-001`):** Option A — Full-Stack TypeScript (`React + Vite`, `Node.js v24 + TypeScript`, `@google/genai`, `Vitest`, `ESLint + Prettier`) organized as npm workspaces (`shared/`, `server/`, `client/`).
- **Architecture & Storage (`ADR-002`, `ADR-003`):** Layered Modular Monolith (`Express/TS`) + Node.js v24 built-in `node:sqlite` (`DatabaseSync`, `WAL` + `FK ON`) + `server/uploads/` (`<uuid>.<safeExt>`, magic-byte verified, ≤10 MB, ≤3 files).
- **Transport & AI Isolation (`ADR-004`, `ADR-005`):** 9 `/api/v1` REST endpoints + `POST` SSE (`meta`, `delta`, `title`, `done`, `error`; `AbortController` stop → `status='stopped'`); `IAiProvider` / `GeminiProvider` (`part.thought` filter, 30s timeout, curated Free-Tier allow-list, `ErrorClassifier`).
- **Locked Conventions (`ADR-006`):** ESLint `max-lines: 100` (proactive split at `85–90` LOC), strict TS (zero `any`), ESM named exports, Prettier (`lf` + `.gitattributes` in `4.1`), Vitest + `supertest` + Testing Library, Conventional Commits.

---

## 3. Verified Runtime & API Baseline (Phase 1.1 & 1.2)

- **Verified Accessible Models (`HTTP 200`):** `gemini-3.5-flash-lite` (**default**), `gemini-3-flash-preview`, `gemini-3.1-flash-lite`.
- **Known Free-Tier Limits:** `gemini-2.5-flash` deprecated (`404`); `gemini-pro-latest` (`gemini-3.1-pro`) `429 limit: 0`; `google_search` grounding `429`. Consumer student plan (~PKR 1,400/mo) is separate from Developer API billing.

---

## 4. Security & Secret Hygiene Policy

- Never commit `.env`, private keys, tokens, or real credentials.
- Configure `GEMINI_API_KEY=<GEMINI_API_KEY>` strictly server-side (protected by [`.gitignore`](.gitignore)); transmit solely via `x-goog-api-key` HTTP header.

---

## 5. Living Documentation Suite (`14` Docs inside `docs/`)

|   # | Document                                                               | Purpose                                                                                                           |
| --: | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
|   1 | [`docs/TASK_CHECKLIST.md`](docs/TASK_CHECKLIST.md)                     | Master 10-phase execution & gate tracker (`1.1` → `10.3`).                                                        |
|   2 | [`docs/SRS.md`](docs/SRS.md)                                           | Verified `1.1` env, `1.2` API matrix, `1.3` baseline, `FR-01`–`FR-14`, `NFR-01`–`NFR-08`, Risks `R-01`–`R-04`.    |
|   3 | [`docs/FEATURE_CATALOGUE.md`](docs/FEATURE_CATALOGUE.md)               | Approved MVP (`F-01`–`F-08`), Stretch (`F-09`–`F-11`), and Out-of-Scope (`F-12`–`F-16`) catalogue.                |
|   4 | [`docs/RTM.md`](docs/RTM.md)                                           | Requirements Traceability Matrix (`RTM v1.0`) mapping `FR`/`NFR` to features, tests, and phases.                  |
|   5 | [`docs/ADRS.md`](docs/ADRS.md)                                         | Architecture Decision Records (`ADR-001`–`ADR-006` accepted).                                                     |
|   6 | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                         | Layered Modular Monolith, SQLite schema/indexes, `server/uploads/` boundary & 20-turn context cap.                |
|   7 | [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md)                       | 9 `/api/v1` REST endpoints, formal `POST` SSE contract, Stop/Abort semantics & error status mapping.              |
|   8 | [`docs/UML_DIAGRAMS.md`](docs/UML_DIAGRAMS.md)                         | 5 approved Mermaid diagrams (Use Case, Component, ERD/Class, Multimodal SSE & Regenerate/Error sequences).        |
|   9 | [`docs/SECURITY_AND_CONVENTIONS.md`](docs/SECURITY_AND_CONVENTIONS.md) | 7 OWASP Top 10/ASVS trust boundaries & locked `ADR-006` TS/React/Node conventions.                                |
|  10 | [`docs/MODULAR_BLUEPRINT.md`](docs/MODULAR_BLUEPRINT.md)               | npm workspaces map (`shared/`, `server/`, `client/`), acyclic DAG layering & `85–90` LOC split policy.            |
|  11 | [`docs/VERTICAL_SLICE_PLAN.md`](docs/VERTICAL_SLICE_PLAN.md)           | Locked vertical-slice backlog (`Slice 0A [4.1]` → `Slice F [6.3]` + conditional `Slice G [6.4]`) & Mermaid graph. |
|  12 | [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md)                               | ISTQB risk-based test matrix, ≤100 LOC test rule, automated gate commands & 6-point blocking DoD.                 |
|  13 | [`docs/PROMPT_LOG.md`](docs/PROMPT_LOG.md)                             | Continuous secret-free prompt engineering & governance sign-off log.                                              |
|  14 | [`docs/LOC_LEDGER.md`](docs/LOC_LEDGER.md)                             | Project-wide exact physical LOC compliance ledger (`[System.IO.File]::ReadAllLines()`).                           |
