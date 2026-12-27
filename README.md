# Gemini Clone — Greenfield Google Gemini Replication

**Academic Context:** University Software Construction & Development (SCD) — 20 Marks  
**Status:** `v1.2.0 Release Ready` (`v1.0.0` 41/41 core sub-parts + `v1.1.0`–`v1.1.1` DVIE 2D & `DEF-002` + `v1.2.0` UI Fixes & Domain-Agnostic 3D Runtime Visualizer `3D-01`–`3D-03`)  
**Architecture & Stack (`ADR-001`–`ADR-008`):** Full-Stack TypeScript (`React + Vite`, `Node.js v24 + Express + TypeScript`, built-in `node:sqlite`, `@google/genai`, `Vitest`, `ESLint max-lines: 100`, `Prettier LF`) organized as npm workspaces (`shared/`, `server/`, `client/`), with zero-dependency 2D DVIE (`ADR-007`) and lazy-loaded vanilla `three@^0.188.0` WebGL strictly in `@gemini-clone/client` (`ADR-008`).

---

## 1. Delivered Capabilities

- **Core Chat & Real-Time Streaming (`F-01`, `F-02`):** Multi-turn context (bounded to latest `20` non-error turns), real-time `POST` Server-Sent Events (`meta`, `thinking`, `delta`, `title`, `done`, `error`), active **Stop/Abort** persisting partial replies (`status='stopped'`), and **Regenerate** latest assistant reply.
- **Persistent Conversations & Auto-Titling (`F-03`):** Embedded `node:sqlite` (`WAL` + `PRAGMA foreign_keys = ON`) CRUD (create, list, load, inline rename, cascade delete with disk cleanup) plus Turn-1 auto-titling with deterministic `429`/timeout fallback.
- **Multimodal Uploads (`F-04`):** `PNG`, `JPEG`, `WebP`, and `PDF` uploads (`≤10 MB` each, `≤3` files/message) via attach button, drag-and-drop, or image paste; dual client + server MIME, extension & magic-byte validation; UUID disk storage (`server/uploads/`); base64 `inlineData` dispatch.
- **Verified Model Selection (`F-05`):** Dynamic `TopBar` selector populated from `GET /api/v1/models`, strictly allow-listing verified Free-Tier Flash models (`models/gemini-3.5-flash-lite` default, `models/gemini-3-flash-preview`, `models/gemini-3.1-flash-lite`).
- **Safe Output Rendering & Thinking Accordion (`F-06`, `F-09`):** `react-markdown` + `remark-gfm` + `rehype-sanitize` XSS protection, `highlight.js/lib/core` AST-only syntax highlighting (zero `dangerouslySetInnerHTML`), 1-click **Copy**, and collapsed-by-default **"Thought process"** accordion (`F-09`) isolated from answer Markdown.
- **Gemini-Inspired Shell & Resilience (`F-07`, `F-08`):** Responsive desktop (`≥1280px`) & mobile (`375px` drawer) UI, starter prompt chips, persistent Light/Dark theme, `helmet`/CORS, `express-rate-limit`, `30s` upstream timeouts, duplicate-submit lock, and non-destructive `ErrorBanner` Retry.
- **Dynamic Visual Intelligence Engine (`DVIE-01`–`DVIE-06`, `v1.1.1` `DEF-002`, `ADR-007`):** Independent, non-fatal **Dual-Panel Visual Workspace** (`>=1024px` split, mobile `Chat`/`Visual` tabs, Fullscreen overlay), zero-dependency **Interactive SVG Graph** (cycle-safe layered DAG layout, zoom/pan/fit/reset, neighbor highlighting & inspector), **L1–L5 Hierarchy Explorer**, offline curated **Asset Cards**, live filesystem-backed **Verified Self-Architecture** (`GET /api/v1/dvie/self-architecture`), per-message **"View Visual"** revisit persisted in `message_visuals`, genuine state-driven **`AssistantStatusPill`**, and presentation-only **"Customize Interface"** modal (accent-matched controls, pure-CSS GPU ambient backgrounds, Live Preview/Apply/Cancel/Reset, and Reduced Motion accessibility).
- **Domain-Agnostic 3D Runtime Visualizer (`3D-01`–`3D-03`, `ADR-008`, `v1.2.0`):** On-demand **`3D View`** button beside **`App Architecture`** and **`3D`** tab inside Visual Workspace powered by lazy-loaded vanilla `three` (`vendor-three` chunk), declarative Zod-validated `Scene3dPlan` JSON (`POST /api/v1/conversations/:id/messages/:messageId/visual-3d` & `GET /api/v1/conversations/:id/visuals-3d`), isolated `message_visuals_3d` SQLite persistence, interactive `OrbitControls`, 8 geometric primitives, animated `CatmullRomCurve3` runtime particle flows, dynamic `plan.toggles` pills (flow & layer isolation), playback/speed/labels/wireframe/auto-rotate/reset/regenerate controls, click-to-inspect node raycasting, graceful WebGL-unavailable fallback, and subtle Light/Dark custom scrollbars.
- **Formally Deferred Stretch Items:** `F-10` (Canvas Side-Panel) and `F-11` (Local Tool Calling).

---

## 2. Prerequisites & Setup (Windows PowerShell 5.1 Safe)

- **Node.js:** `v24.x` LTS (verified on `v24.14.1` — built-in `node:sqlite` requires Node v24; zero native C++ build tools needed)
- **npm:** `v11.x` (verified on `11.11.0`)
- **Gemini API Key:** Developer API key set in your local environment (**never** commit `.env` or secrets to Git)

> **Path-Space Safety:** Quote paths containing spaces (e.g., `cd "C:\Users\<user>\...\gemini clone"`) and use `;` (never `&&`) in Windows PowerShell 5.1.

### Install Dependencies

```powershell
npm ci
```

### Configure `<GEMINI_API_KEY>` (Server-Only — Never Exposed to Browser)

Copy `.env.example` to `.env` (git-ignored) or export in your PowerShell session:

```powershell
# Option 1 (Session-only, zero secret files on disk — recommended):
$env:GEMINI_API_KEY = "<GEMINI_API_KEY>"

# Option 2 (Local git-ignored .env file — never commit!):
Copy-Item .env.example .env
# Edit .env and replace <GEMINI_API_KEY> with your Gemini Developer API key
```

### Run Development Servers (Two PowerShell Terminals)

```powershell
# Terminal 1 — Express API & SQLite backend (http://localhost:8000):
npm run dev:server

# Terminal 2 — React + Vite SPA with /api proxy (http://localhost:5173):
npm run dev:client
```

Open **`http://localhost:5173`** in a modern Chromium, Edge, or Firefox browser. See [`docs/USER_MANUAL.md`](docs/USER_MANUAL.md) for a step-by-step feature guide.

---

## 3. Automated Quality Gates & Verification Commands

| Command                                                                                                               | Purpose                                                                              | Expected Outcome            |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------- |
| `npm run lint`                                                                                                        | ESLint across `shared`, `server`, `client` (`max-lines: 100`, zero `any`)            | `0` errors, `0` warnings    |
| `npm run format:check`                                                                                                | Prettier LF formatting check                                                         | All matched files formatted |
| `npm run typecheck`                                                                                                   | Strict `tsc --noEmit` across all 3 workspaces                                        | Clean (`0` errors)          |
| `npm test`                                                                                                            | Full offline Vitest suite (`135` tests across `65` files; `8` live skipped)          | `135 passed \| 8 skipped`   |
| `npm run build`                                                                                                       | Production `tsc` (`shared`, `server`) + `vite build` (`client`, lazy `vendor-three`) | Clean (`0` chunk warnings)  |
| `$env:RUN_LIVE_API_TESTS='1'; npm run test:live --workspace=@gemini-clone/server; Remove-Item Env:RUN_LIVE_API_TESTS` | Opt-in sequential live Gemini API smoke suite incl. `scene3d-live` (requires key)    | `8 passed (8)`              |

---

## 4. Known Limitations & Free-Tier Constraints

- **Developer API Free Tier:** `models/gemini-2.5-flash` (`404` deprecated), `gemini-pro-latest` / `gemini-3.1-pro` (`429 limit: 0`), and `google_search` grounding (`429`) are restricted on the Free Tier and intentionally excluded. Consumer student plans (~PKR 1,400/mo) are billed separately from Gemini Developer API quotas.
- **Single-User Local Architecture:** Duplicate submits are guarded client-side (`inFlightRef`) plus server-side `express-rate-limit` (`15/min`); multi-user authentication and a server-side per-conversation mutex are out of MVP scope.
- **Model-Decided Thought Summaries:** `models/gemini-3-flash-preview` emits `part.thought` summaries opportunistically on reasoning prompts when `maxOutputTokens` is unset or `≥256`; the **"Thought process"** accordion renders conditionally only when thought text arrives.
- **Supply-Chain Triage:** Read-only `npm audit` findings are triaged in [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md) (`0` exploitable critical runtime issues; `vitest` / `@google/genai` + `zod v4` major upgrades deferred post-submission).

---

## 5. Living Documentation & Academic Deliverables (`19` Docs inside `docs/`)

|   # | Document                                                               | Purpose                                                                                                          |
| --: | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
|   1 | [`docs/UNIVERSITY_PROMPT_REPORT.md`](docs/UNIVERSITY_PROMPT_REPORT.md) | **Deliverable #2:** Complete SCD Prompt Engineering & Governance Report (`PROMPT-001` → `PROMPT-027`, `v1.1.0`). |
|   2 | [`docs/USER_MANUAL.md`](docs/USER_MANUAL.md)                           | End-user guide for chat, multimodal uploads, models, Thinking accordion, DVIE 2D/3D View & Customize Interface.  |
|   3 | [`docs/TASK_CHECKLIST.md`](docs/TASK_CHECKLIST.md)                     | Master 10-phase execution & gate tracker (`1.1` → `10.3`).                                                       |
|   4 | [`docs/SRS.md`](docs/SRS.md)                                           | Verified environment, Free-Tier API matrix, `FR-01`–`FR-14`, `NFR-01`–`NFR-08`, Risks `R-01`–`R-04`.             |
|   5 | [`docs/FEATURE_CATALOGUE.md`](docs/FEATURE_CATALOGUE.md)               | Approved MVP (`F-01`–`F-08`), Stretch (`F-09` built; `F-10`/`F-11` deferred), Out-of-Scope (`F-12`–`F-16`).      |
|   6 | [`docs/RTM.md`](docs/RTM.md)                                           | Bidirectional Requirements Traceability Matrix (`FR`/`NFR` + `DVIE-01`–`06` + `3D-01`–`03` → tests & evidence).  |
|   7 | [`docs/ADRS.md`](docs/ADRS.md)                                         | Architecture Decision Records (`ADR-001`–`ADR-008`, incl. zero-dep 2D DVIE & lazy vanilla Three.js 3D engine).   |
|   8 | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)                         | Layered Modular Monolith, reconciled SQLite + `message_visuals` + `message_visuals_3d` & `dvie`/`dvie-3d`.       |
|   9 | [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md)                       | Reconciled `13` `/api/v1` REST & `POST` SSE contracts (incl. DVIE 2D & on-demand 3D visual endpoints).           |
|  10 | [`docs/UML_DIAGRAMS.md`](docs/UML_DIAGRAMS.md)                         | 5 Mermaid UML diagrams (Use Case, Component, ERD/Class, Multimodal SSE & Regenerate sequences).                  |
|  11 | [`docs/SECURITY_AND_CONVENTIONS.md`](docs/SECURITY_AND_CONVENTIONS.md) | 7 OWASP Top 10/ASVS trust boundaries & locked `ADR-006` coding conventions.                                      |
|  12 | [`docs/MODULAR_BLUEPRINT.md`](docs/MODULAR_BLUEPRINT.md)               | Workspaces map (`shared/`, `server/`, `client/`), acyclic DAG & `≤100` LOC split policy.                         |
|  13 | [`docs/VERTICAL_SLICE_PLAN.md`](docs/VERTICAL_SLICE_PLAN.md)           | Vertical-slice backlog (`Slice 0A` → `Slice G`) & Mermaid dependency graph.                                      |
|  14 | [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md)                               | Reconciled ISTQB risk-based test matrix, gate commands & 6-point blocking DoD.                                   |
|  15 | [`docs/QA_REPORT.md`](docs/QA_REPORT.md)                               | Phase 7 automated (`87/87`) + live (`5/5`) QA report, empirical CRUD/TTFC perf & closed `DEF-001`.               |
|  16 | [`docs/SECURITY_AUDIT.md`](docs/SECURITY_AUDIT.md)                     | Phase 8 OWASP 7-boundary audit, Git secret scan, `npm audit` triage & certified LOC audit.                       |
|  17 | [`docs/ISO_25010_EVALUATION.md`](docs/ISO_25010_EVALUATION.md)         | ISO/IEC 25010 quality evaluation matrix backed by empirical QA & security evidence.                              |
|  18 | [`docs/PROMPT_LOG.md`](docs/PROMPT_LOG.md)                             | Continuous secret-free prompt engineering & gate sign-off ledger.                                                |
|  19 | [`docs/LOC_LEDGER.md`](docs/LOC_LEDGER.md)                             | Certified physical LOC ledger (`306/306` handwritten files `≤100` LOC, `0` violations).                          |


[![Live Demo](https://img.shields.io/badge/Live%20Demo-Railway-8b5cf6?style=for-the-badge)](https://gemini-cloneclient-production.up.railway.app)

> **Live App:** [https://gemini-cloneclient-production.up.railway.app](https://gemini-cloneclient-production.up.railway.app)
> *(Note: hosted on Railway Free Plan — may take ~5–10 seconds to wake after idle time.)*
