# Master Task Checklist (10 Phases — Living Tracker)

**Governance Status Key:** `APPROVED & ACHIEVED` | `IN PROGRESS` | `AWAITING REVIEW` | `AWAITING GATE` | `PENDING` | `CONDITIONAL`  
**Tracked Scope:** 10 Phases / **41 of 41 numbered sub-parts (`1.1` → `10.3`) `APPROVED & ACHIEVED`** — Release **`v1.0.0`** (`Slice 0A [4.1]` → `Slice G [6.4]`, QA & `DEF-001` closure `[7.1–7.4]`, OWASP & LOC certification `[8.1–8.3]`, Release Docs & Prompt Report `[9.1–9.4]`, Closure & `v1.0.0` Tag `[10.1–10.3]`)

| ID | Phase & Sub-Part Deliverable | ANTIGRAVITY | GEMINI REVIEW | USER GATE |
|---|---|---|---|---|
| **1.1** | **Phase 1 — Discovery & Setup:** Local Environment & Toolchain Audit | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **1.2** | Phase 1: Gemini API & Model Access Verification (Live Read-Only) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **1.3** | Phase 1: Reference Baseline & Frozen Stack Selection (Option A) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **1.4** | Phase 1: SRS, Feature Catalogue & Initial RTM v1.0 Approval | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **1.5** | Phase 1: Clean Workspace, Git & Living Docs Setup (First Write) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **2.1** | **Phase 2 — Architecture & Blueprint:** Layered Modular Monolith & Core ADRs (`ADR-002`, `ADR-005`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **2.2** | Phase 2: SQLite (`node:sqlite`) Schema, Context Cap & Binary Upload Boundary (`ADR-003`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **2.3** | Phase 2: `/api/v1` REST & POST SSE Contracts, Error Schema & 5 UML Diagrams (`ADR-004`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **2.4** | Phase 2: OWASP Trust Boundaries & Locked TS/React/Node Coding Conventions (`ADR-006`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **2.5** | Phase 2: Architecture Blueprint Sync & Living Docs Update | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **3.1** | **Phase 3 — Build & Test Blueprints:** Modular Blueprint, npm Workspaces Map & `85–90` LOC Split Policy | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **3.2** | Phase 3: Locked Vertical-Slice Backlog (`Slice 0A [4.1]` → `Slice F [6.3]` + Conditional `Slice G [6.4]`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **3.3** | Phase 3: ISTQB Risk-Based Test Plan, Automated Gates & 6-Point Per-Slice DoD | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **3.4** | Phase 3: Phase 3 Living Trackers Sync & Build Authorization Prep | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **4.1** | **Phase 4 — Scaffolding & Skeleton:** `Slice 0A` — npm Workspaces, Tooling, `.gitattributes`, ESLint `max-lines: 100` & `shared/` | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **4.2** | Phase 4: `Slice 0B` — Config Loader (`env.ts`), Redacting `logger.ts`, `ErrorClassifier`, `helmet`/CORS & `/api/v1/health` | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **4.3** | Phase 4: `Slice 0C` — Isolated `IAiProvider`, Verified Model Registry, `GeminiProvider` (`@google/genai`), `/api/v1/models` & Live Smoke | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **4.4** | Phase 4: Phase 4 Exit Gate — Foundation Review & Phase 5 Authorization | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **5.1** | **Phase 5 — Core Chat & Streaming:** `Slice A` — `node:sqlite` Persistence, Repositories, Safe Upload Cleanup & Conversations CRUD API | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **5.2** | Phase 5: `Slice B` — Context Assembler, `POST` SSE Streaming, Stop/Abort (`status='stopped'`) & Regenerate API (`F-01`, `F-02`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **5.3** | Phase 5: `Slice C` — Core Gemini-Inspired Client UI, SSE Client, Sanitized Markdown, Code Highlight/Copy, Theme & Error Recovery (`F-01`–`F-03`, `F-06`–`F-08`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **5.4** | Phase 5: Phase 5 Exit Gate — Core Chat, Streaming & Client UI Review (`Phase 6` Authorization) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **6.1** | **Phase 6 — Multimodal, Models & Polish:** `Slice D` — Dynamic Verified Model Selector & Turn-1 Auto-Titling with Fallback (`F-03`, `F-05`, `F-07`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **6.2** | Phase 6: `Slice E` — Multimodal PNG/JPEG/WEBP & PDF Upload Pipeline (`F-04`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **6.3** | Phase 6: `Slice F` — Rate-Limit (`express-rate-limit`), Duplicate-Submit Lock, Safety Resilience & Vendor Chunk Polish (`F-07`, `F-08`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **6.4** | Phase 6: `Slice G` — `F-09` Collapsed-by-Default Thinking Summary Accordion (`F-10` Canvas & `F-11` Local Tool Calling formally Deferred) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **6.5** | Phase 6: Phase 6 Exit Gate — Multimodal, Models, Hardening & `F-09` Review (`Phase 7` Authorization) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **7.1** | **Phase 7 — System Verification & QA:** Full Automated (`87/87` offline, `lint`/`format`/`typecheck`/`build`) & Gated Live (`5/5`, `DEF-001` closed) Suite | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **7.2** | Phase 7: RTM Acceptance (`FR-01`–`FR-14`, `NFR-01`–`NFR-08`), OWASP/Boundary Audit & SRS↔RTM Drift Review (`DEF-001` closed) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **7.3** | Phase 7: Empirical Performance Benchmark (File-Backed SQLite CRUD, Live SSE TTFC & Bundle) + `docs/QA_REPORT.md` | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **7.4** | Phase 7: Remediate `DEF-001` (`maxOutputTokens >= 256` Thinking Guard) & Re-Verify Full Offline (`87/87`) + Live (`5/5`) QA Suite | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **8.1** | **Phase 8 — Security & Compliance Audit:** OWASP Top 10 / ASVS 7-Boundary Audit, Full Git Secret Scan & Read-Only `npm audit` Triage (`docs/SECURITY_AUDIT.md`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **8.2** | Phase 8: Certified Project-Wide 100-LOC Ledger Audit, 12 Coding Standards & Circular Import Audit | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **8.3** | Phase 8: ISO/IEC 25010 Quality Evaluation Matrix & Pre-Release Compliance Sign-Off (`docs/ISO_25010_EVALUATION.md`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **9.1** | **Phase 9 — Final Docs & Deliverables:** Evaluator `README.md`, `USER_MANUAL.md`, 5-Doc Drift Reconciliation & `ISO_25010_EVALUATION.md` | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **9.2** | Phase 9: Clean-Clone Verification (`git clone` → `npm ci` → `typecheck` → `test` → `build` + temp cleanup) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **9.3** | Phase 9: University SCD Prompt Engineering & Governance Report (`docs/UNIVERSITY_PROMPT_REPORT.md` — Deliverable #2) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **9.4** | Phase 9: Final Dual-Deliverable Check & Pre-Demo Walkthrough Readiness (`READY / USER-SIDE PRE-DEMO CHECKLIST`) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **10.1** | **Phase 10 — Packaging & Sign-Off:** Final Git History & Branch Hygiene Audit (`main`, Conventional Commits) | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **10.2** | Phase 10: Annotated `v1.0.0` Release Tagging & Final Submission Artifact Verification | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |
| **10.3** | Phase 10: Final Gemini Review, User Gate & University SCD 20-Mark Sign-Off | APPROVED & ACHIEVED | APPROVED & ACHIEVED | APPROVED & ACHIEVED |

---

> **Honest Human-Verification Footnote (`9.4`):** All automated offline gates (`87/87`), gated live Gemini API proofs (`5/5`), empirical SQLite/SSE latency probes, OWASP/secret/LOC audits, and clean-clone `npm ci`/`typecheck`/`test`/`build` verification were executed directly by Antigravity. The interactive live browser visual walkthrough ([`docs/QA_REPORT.md`](QA_REPORT.md#6-manual-browser-verification-checklist-for-user)) is recorded accurately as **`READY / USER-SIDE PRE-DEMO CHECKLIST`** to be executed by the user prior to/at live academic demonstration.
