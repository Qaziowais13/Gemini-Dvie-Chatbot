# Master Task Checklist (10 Phases — Living Tracker)

**Governance Status Key:** `APPROVED & ACHIEVED` | `IN PROGRESS` | `AWAITING REVIEW` | `AWAITING GATE` | `PENDING` | `BLOCKED`  
**Tracked Scope:** 10 Phases (`1.1` → `10.3`; Phase 1–2 finalized at `1.1`–`2.5`, Phases 3–10 queued)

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
| **2.5** | Phase 2: Architecture Blueprint Sync & Living Docs Update | IN PROGRESS | AWAITING REVIEW | AWAITING GATE |
| **3.1** | **Phase 3 — Scaffolding & Tooling:** Workspace `package.json` & TypeScript Config | PENDING | PENDING | PENDING |
| **3.2** | Phase 3: ESLint, Prettier, Vitest & 100-LOC Guardrails Setup | PENDING | PENDING | PENDING |
| **3.3** | Phase 3: `.env.example` Template & Runtime Config Validation | PENDING | PENDING | PENDING |
| **3.4** | Phase 3: Health Endpoint & Frontend/Backend Skeleton Smoke Check | PENDING | PENDING | PENDING |
| **4.1** | **Phase 4 — Core Gemini Runtime:** `@google/genai` Client Wrapper & Verified Model Registry | PENDING | PENDING | PENDING |
| **4.2** | Phase 4: Unary & Streaming Chat Generation Service | PENDING | PENDING | PENDING |
| **4.3** | Phase 4: Multi-Turn Context Assembly & Token-Budget Guardrails | PENDING | PENDING | PENDING |
| **4.4** | Phase 4: Schema-Constrained JSON Output & Auto-Title Utility | PENDING | PENDING | PENDING |
| **4.5** | Phase 4: Error Normalization (`404`/`429`/Timeout) & Backend Unit Tests | PENDING | PENDING | PENDING |
| **5.1** | **Phase 5 — Persistence & Lifecycle:** Persistence Adapter Implementation (per `ADR-003`) | PENDING | PENDING | PENDING |
| **5.2** | Phase 5: Conversation CRUD (Create, List, Select, Rename, Delete) | PENDING | PENDING | PENDING |
| **5.3** | Phase 5: Message History Persistence & Turn Ordering Integrity | PENDING | PENDING | PENDING |
| **5.4** | Phase 5: Repository Integration Tests & Data Integrity Verification | PENDING | PENDING | PENDING |
| **6.1** | **Phase 6 — Multimodal Pipeline:** Attachment Validation (MIME Allowlist & Size Caps) | PENDING | PENDING | PENDING |
| **6.2** | Phase 6: Image (`PNG/JPEG/WEBP`) & Document (`PDF`) `inlineData` Encoding | PENDING | PENDING | PENDING |
| **6.3** | Phase 6: Multimodal Prompt Assembly & Usage Metadata Tracking | PENDING | PENDING | PENDING |
| **6.4** | Phase 6: Multimodal Security & Edge-Case Tests (Oversize / Invalid MIME) | PENDING | PENDING | PENDING |
| **7.1** | **Phase 7 — Frontend UI & UX:** App Shell, Collapsible Sidebar & Light/Dark Theme | PENDING | PENDING | PENDING |
| **7.2** | Phase 7: Chat Viewport, Sanitized Markdown & Syntax-Highlighted Code | PENDING | PENDING | PENDING |
| **7.3** | Phase 7: Prompt Composer, File Upload Controls & Attachment Previews | PENDING | PENDING | PENDING |
| **7.4** | Phase 7: Incremental Streaming Renderer, Stop Control & Copy/Regenerate | PENDING | PENDING | PENDING |
| **7.5** | Phase 7: Verified Model Selector UI & Tier/Quota Status Indicators | PENDING | PENDING | PENDING |
| **8.1** | **Phase 8 — Integration & Resilience:** End-to-End Chat & Streaming Integration | PENDING | PENDING | PENDING |
| **8.2** | Phase 8: Conversation Switching, Reload Sync & Optimistic State Handling | PENDING | PENDING | PENDING |
| **8.3** | Phase 8: Graceful Degradation for `429` Quota, Timeouts & Network Errors | PENDING | PENDING | PENDING |
| **8.4** | Phase 8: Keyboard Accessibility, ARIA Landmarks & Responsive Polish | PENDING | PENDING | PENDING |
| **9.1** | **Phase 9 — Verification & QA:** Full Automated Vitest Unit/Integration/Contract Suite | PENDING | PENDING | PENDING |
| **9.2** | Phase 9: ISO/IEC 25010 NFR Verification (Latency, Security, Reliability, Usability) | PENDING | PENDING | PENDING |
| **9.3** | Phase 9: RTM Closure, 100-LOC Ledger Audit & Pre-Release Secret Scan | PENDING | PENDING | PENDING |
| **10.1** | **Phase 10 — Packaging & Sign-Off:** Final Living Docs Synchronization | PENDING | PENDING | PENDING |
| **10.2** | Phase 10: Clean-Machine Runbook & End-to-End Demo Rehearsal | PENDING | PENDING | PENDING |
| **10.3** | Phase 10: Final Git Hygiene Audit, Release Tag & SCD 20-Mark Sign-Off | PENDING | PENDING | PENDING |
