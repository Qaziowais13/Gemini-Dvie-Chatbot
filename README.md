# Gemini Clone — Greenfield Google Gemini Replication

**Academic Context:** University Software Construction & Development (SCD) — 20 Marks  
**Current Status:** `Phase 1 — Sub-Part 1.5` (`1.1`–`1.4` Approved & Achieved; `1.5` In Progress — Ready for Gemini Review)  
**Repository State:** Greenfield workspace initialized with governance & living docs only (**no application code, no `package.json`, and no packages installed yet**).

---

## 1. Three-Way Operating Role Model

| Role | Responsibility |
|---|---|
| **Gemini Advisory** | Requirements governance, reference baseline sign-off, architecture review, and phase-gate approval. |
| **Antigravity Builder** | Disciplined local execution, live verification, Git hygiene, living documentation maintenance, and Phase 3+ implementation. |
| **Gemini API Runtime** | Live Google Gemini Developer API (`v1beta`) execution backend (`x-goog-api-key` header authentication). |

---

## 2. Frozen Technology Stack (Option A — Full-Stack TypeScript)

Approved in `1.3` and recorded in [`docs/ADRS.md`](docs/ADRS.md) (`ADR-001`):

- **Frontend:** React + Vite (TypeScript)
- **Backend Runtime:** Node.js v24 + TypeScript
- **AI SDK:** `@google/genai` (official Google Gen AI SDK)
- **Testing:** Vitest
- **Code Quality:** ESLint + Prettier

> **Phase 2 Decisions Deferred:** Architectural style (`ADR-002`), persistence engine (`ADR-003`), and streaming/transport protocol (`ADR-004`) are intentionally undecided and reserved for Phase 2.

---

## 3. Verified Runtime & API Baseline (Phase 1.1 & 1.2)

- **Default Verified Model:** `gemini-3.5-flash-lite` (passed unary text, SSE streaming, multi-turn context, PNG & PDF multimodal `inlineData`, and schema-constrained JSON).
- **Additional Verified Models:** `gemini-3-flash-preview` (thinking-capable), `gemini-3.1-flash-lite`.
- **Known Tier / Model Limits:** Free-Tier API key (`gemini-2.5-flash` deprecated `404`; `gemini-3.1-pro` / `gemini-pro-latest` Free-Tier `429 limit: 0`; `google_search` grounding `429`). Consumer student plan (~PKR 1,400/mo) is separate from Developer API billing.

---

## 4. Security & Secret Hygiene Policy

- Never commit `.env`, private keys, tokens, or real credentials.
- Configure `GEMINI_API_KEY=<GEMINI_API_KEY>` locally via environment variables or an untracked `.env` file (protected by [`.gitignore`](.gitignore)).
- Pass `<GEMINI_API_KEY>` exclusively server-side in the `x-goog-api-key` HTTP header; never expose it in client bundles, URLs, logs, or documentation.

---

## 5. Living Documentation Suite

| Document | Purpose |
|---|---|
| [`docs/TASK_CHECKLIST.md`](docs/TASK_CHECKLIST.md) | Master 10-phase / 41-sub-part execution & approval tracker (`1.1` → `10.3`). |
| [`docs/SRS.md`](docs/SRS.md) | Verified environment, API matrix, reference baseline, `FR-01`–`FR-14`, `NFR-01`–`NFR-08`, and Risks `R-01`–`R-04`. |
| [`docs/FEATURE_CATALOGUE.md`](docs/FEATURE_CATALOGUE.md) | Approved MVP (`F-01`–`F-08`), Stretch (`F-09`–`F-11`), and Out-of-Scope (`F-12`–`F-16`) catalogue. |
| [`docs/RTM.md`](docs/RTM.md) | Requirements Traceability Matrix (`RTM v1.0`) mapping `FR`/`NFR` to features, tests, and phases. |
| [`docs/ADRS.md`](docs/ADRS.md) | Architecture Decision Records (`ADR-001` accepted; `ADR-002`–`ADR-004` pending Phase 2). |
| [`docs/PROMPT_LOG.md`](docs/PROMPT_LOG.md) | Continuous sanitized prompt-engineering & sign-off audit log. |
| [`docs/LOC_LEDGER.md`](docs/LOC_LEDGER.md) | Project-wide physical LOC compliance ledger (≤100 LOC governance). |
