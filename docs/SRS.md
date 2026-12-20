# Software Requirements Specification (SRS) — v1.1 (Phase 9 Reconciled)

## 1. Verified Environment Baseline (Sub-Part 1.1)
- **OS & Shell:** Microsoft Windows NT `10.0.26300.0` (Windows 11) | Windows PowerShell `5.1.26100.9818` (`;` chaining required).
- **Toolchain:** Node.js `v24.14.1`, npm `11.11.0`, Python `3.11.9`, Git `2.56.0.windows.4`.
- **Workspace:** `C:\Users\840 G6\Downloads\gemini clone` (note space in directory path — all CLI paths must be quoted).
- **Credentials:** `GEMINI_API_KEY` verified `SET (redacted)` in Windows `Process` scope; never stored in repo or client code.

## 2. Verified Live Gemini API Free-Tier Matrix (Sub-Part 1.2)
Endpoint base: `https://generativelanguage.googleapis.com/v1beta/...` | Auth: `x-goog-api-key` header only (`GET /v1beta/models` → `200`, 1303 ms, 75 total / 54 `generateContent` models).
- **Verified Accessible Flash Models (`HTTP 200`, 1,048,576 in / 65,536 out):**
  1. `gemini-3.5-flash-lite` (**Default**): Unary text `200` (1828 ms), SSE streaming `200` (1106 ms TTFC / 7 text chunks / 1423 ms total), 3-turn context `200` (1422 ms), PNG `inlineData` `200` (1541 ms), PDF `inlineData` `200` (710 ms), JSON schema `200` (718 ms).
  2. `gemini-3-flash-preview`: `200` (2064 ms, 77 thought tokens).
  3. `gemini-3.1-flash-lite`: `200` (4135 ms).
- **Verified Restrictions & Deprecations:** `gemini-2.5-flash` → `404 NOT_FOUND` (deprecated for new users); `gemini-pro-latest` (`gemini-3.1-pro`) → `429 RESOURCE_EXHAUSTED` (Free-Tier `limit: 0` RPM/RPD/IPM/IPD); `google_search` grounding → `429 RESOURCE_EXHAUSTED`; `gemini-3.5-flash` (25s), `gemini-flash-latest` (15s), `gemma-4-31b-it` (15s) timed out.
- **Billing Separation:** The consumer student plan (~PKR 1,400/mo) is separate from Gemini Developer API billing; API requests run under Developer API Free Tier.

## 3. Verified Reference Baseline & Frozen Stack (Sub-Part 1.3)
- **Reference Baseline:** Minimalist Google Gemini web chat UX (collapsible conversation sidebar, welcome prompt starters, central multimodal composer, incremental streaming Markdown/code responses, verified model selector, Light/Dark theme, transparent quota/error states).
- **Frozen Stack (Option A — Full-Stack TypeScript):** React + Vite, Node.js v24 + TypeScript, `@google/genai`, Vitest, ESLint + Prettier (`ADR-001`). Architectural style (`ADR-002`), persistence engine (`ADR-003`), and streaming transport (`ADR-004`) are deferred to Phase 2.

## 4. Functional Requirements (`FR-01`–`FR-14`)
| ID | Requirement Statement |
|---|---|
| `FR-01` | Accept user text prompts and display generated responses from the selected verified Gemini model. |
| `FR-02` | Preserve ordered multi-turn conversation context (`user`/`model` turns) across follow-up prompts. |
| `FR-03` | Stream response chunks incrementally in real time using the transport protocol selected in `ADR-004`. |
| `FR-04` | Provide an active Stop/Abort control to cancel in-flight generation cleanly without corrupting thread state. |
| `FR-05` | Support conversation CRUD (create, list, select, rename, delete) backed by `ADR-003` persistence. |
| `FR-06` | Auto-generate concise Turn-1 conversation titles via system-prompted plain-text generation (`maxOutputTokens: 32`, sanitized `≤60` chars) with deterministic `429`/timeout fallback. |
| `FR-07` | Allow image uploads (`image/png`, `image/jpeg`, `image/webp`) with client preview and multimodal `inlineData` dispatch. |
| `FR-08` | Allow PDF document uploads (`application/pdf`) for multimodal extraction/Q&A via `inlineData`. |
| `FR-09` | Validate attachment MIME types and file-size ceilings on both client and server prior to API dispatch. |
| `FR-10` | Provide a model selector restricted to verified accessible models (`models/gemini-3.5-flash-lite` default, `models/gemini-3-flash-preview`, `models/gemini-3.1-flash-lite`). |
| `FR-11` | Display model capabilities/tier badges and prevent invalid calls to deprecated (`404`) or zero-quota (`429`) models/tools. |
| `FR-12` | Render sanitized Markdown (headings, lists, tables, syntax-highlighted code) with copy and regenerate actions. |
| `FR-13` | Provide a responsive Gemini-inspired workspace with collapsible sidebar, starter prompts, and Light/Dark theme toggle. |
| `FR-14` | Proxy all Gemini requests server-side with normalized error responses (`429` quota, `404`, timeout, validation). |

## 5. Non-Functional Requirements (`NFR-01`–`NFR-08` — ISO/IEC 25010)
| ID | ISO/IEC 25010 Characteristic | Target Measurable Criterion |
|---|---|---|
| `NFR-01` | Performance Efficiency | Median TTFC ≤ 3.0s on `gemini-3.5-flash-lite` (baseline 1.1s); smooth UI rendering during streaming. |
| `NFR-02` | Security | `<GEMINI_API_KEY>` server-only (`x-goog-api-key`), never in browser/URLs/Git; `.env` ignored; Markdown XSS-sanitized. |
| `NFR-03` | Reliability | Explicit upstream timeouts; graceful recovery from `429`, `404`, mid-stream drops, and malformed payloads. |
| `NFR-04` | Maintainability | ≤100 physical LOC per source/config file tracked in `LOC_LEDGER.md`; TypeScript `strict: true`; zero ESLint errors. |
| `NFR-05` | Usability | Keyboard-accessible composer (`Enter`/`Shift+Enter`, `Esc`), ARIA labels, responsive desktop & mobile layouts. |
| `NFR-06` | Compatibility | Runs on Windows PowerShell 5.1+, Node v24 LTS, and modern Chromium/Firefox/Edge browsers despite path spaces. |
| `NFR-07` | Testability | Automated Vitest suite covering services, validators, error mappers, persistence adapters, and UI components. |
| `NFR-08` | Functional Suitability | 100% bidirectional traceability across `FR`/`NFR` → `F-01`–`F-08` → code & tests in `docs/RTM.md`. |

## 6. Project Risks (`R-01`–`R-04`)
| ID | Risk Description | Mitigation Strategy |
|---|---|---|
| `R-01` | Free-Tier quota exhaustion (`429`) or zero-quota Pro/Search features. | Default to `gemini-3.5-flash-lite`; gate Pro/Search; display retry UX; mock API in automated tests. |
| `R-02` | Upstream model deprecation (`404`) or slow/hanging preview endpoints. | Centralize verified model registry; enforce `AbortSignal` timeouts; support clean model fallback. |
| `R-03` | Accidental leakage of `<GEMINI_API_KEY>` in Git, logs, or Vite bundle. | Protected `.gitignore`, server-only proxy, ban `VITE_` secret prefix, mandatory secret audits. |
| `R-04` | Scope creep, 100-LOC drift, or PowerShell quoting bugs on path space. | Freeze MVP (`F-01`–`F-08`), audit `LOC_LEDGER.md` every commit, quote all Windows paths strictly. |

---

> **Phase 9 (`9.1`) Cross-Reference & Reconciliation Footnote:** Canonical IDs in this SRS and [`docs/RTM.md`](RTM.md) are authoritative (`FR-06` = Turn-1 Auto-Titling, `FR-10` = Verified Model Selector, `NFR-01` = Performance Efficiency, `NFR-02` = Security, `NFR-05` = Usability). Informal Phase 6–7 task-prompt shorthands (`FR-07` for auto-titling, `FR-12` for model selector, `NFR-02` for performance, `NFR-05` for security) map directly to these canonical IDs. `FR-06` was updated from Phase 1's `responseSchema` draft to the approved plain-text (`maxOutputTokens: 32`) + deterministic fallback implementation (`4.3`/`6.1`) for lower latency and token overhead.
