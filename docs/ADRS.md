# Architecture Decision Records (ADRs)

This log captures every binding architectural decision made across the project lifecycle. Decisions follow immutability: superseded ADRs remain archived and link to their replacement.

---

## ADR-001: Frozen Technology Stack — Option A (Full-Stack TypeScript)
- **Status:** `ACCEPTED` (Approved in Phase `1.3` — Frozen Baseline)
- **Date:** 2026-12-20
- **Decision Makers:** User Gate, Gemini Advisory, Antigravity Builder

### Context
The project requires a maintainable, strictly typed greenfield replication of the Google Gemini web experience for a 20-mark University SCD deliverable, running reliably on the verified local workstation (Windows 11, PowerShell 5.1, Node.js `v24.14.1`, npm `11.11.0`) while enforcing ≤100 physical LOC modularity and full automated testability.

### Decision
Adopt **Option A — Full-Stack TypeScript** as the frozen technology stack:
1. **Frontend:** React + Vite (TypeScript)
2. **Backend Runtime:** Node.js v24 LTS + TypeScript
3. **Gemini SDK:** `@google/genai` (official Google Gen AI SDK for Developer API `v1beta`)
4. **Testing Framework:** Vitest
5. **Code Quality:** ESLint + Prettier

### Rationale
- Single language (`TypeScript`) across frontend, backend, shared contracts, and tests eliminates serialization drift and reduces cognitive overhead.
- Native alignment with verified local Node.js `v24.14.1` (built-in `fetch`, `AbortSignal.timeout`, modern ESM/TS support) and official `@google/genai` SDK support.
- Fast feedback loops via Vite HMR and Vitest, with deterministic formatting/linting for SCD governance compliance.

### Consequences
- All Phase 3+ source modules will use TypeScript (`strict: true`) and obey the ≤100 physical LOC cap.
- `<GEMINI_API_KEY>` remains strictly server-side in the Node.js runtime; Vite must never bundle server secrets (`VITE_*` prefix banned for secrets).
- Architecture style, persistence technology, and streaming protocol remain deliberately uncoupled from this stack choice until Phase 2.

---

## Pending Phase 2 ADRs (Deferred — No Premature Commitment)

| ADR ID | Decision Topic | Target Phase | Key Drivers to Evaluate in Phase 2 | Status |
|---|---|---|---|---|
| **ADR-002** | **Architectural Style & Module Boundaries** | Phase `2.1` | Clean separation of UI, API routes, Gemini adapter, and storage under ≤100 LOC modularity; testability without over-engineering. | `PENDING` |
| **ADR-003** | **Persistence / Storage Engine** | Phase `2.2` | Local durability on Windows, zero-friction setup for clean-machine demo, schema clarity for conversations/messages/attachments. | `PENDING` |
| **ADR-004** | **Streaming & Transport Protocol** | Phase `2.3` | Incremental chunk delivery latency (TTFC), browser cancellation (`AbortController`), proxy simplicity, and resilience on mid-stream errors. | `PENDING` |
