# Security Controls & Locked Coding Conventions — Phase 2 (`ADR-006`)

**Status:** Approved (`2.4`) | **Standards:** OWASP Top 10 / ASVS Level 1–2 + 12 Mandatory SCD Governance Standards

---

## 1. Seven OWASP Top 10 / ASVS Trust Boundaries & Controls

| Boundary | OWASP Ref | Threat Mitigated | Binding Control |
|---|---|---|---|
| **TB-1: Secret Isolation** | A02 / A07 | `<GEMINI_API_KEY>` exposure in client JS, URLs, logs, or Git history. | Read key strictly server-side from `process.env.GEMINI_API_KEY`; send exclusively via `x-goog-api-key` header; ban `VITE_*` secret prefixes; enforce `.gitignore` + secret-pattern scans; redact in logs. |
| **TB-2: Client Markdown XSS** | A03 / A05 | Malicious HTML/script injection inside LLM Markdown outputs. | Render AI text strictly via `react-markdown` + `rehype-sanitize` (and `DOMPurify` where any HTML parsing applies); ban `dangerouslySetInnerHTML`; restrict link protocols to `http:`, `https:`, `mailto:`. |
| **TB-3: SQL Injection** | A03 | Arbitrary SQL execution via conversation IDs, titles, or prompts. | 100% parameterized prepared statements via Node.js v24 `node:sqlite` (`DatabaseSync`); zero string-concatenated SQL; enforce `PRAGMA foreign_keys = ON` and schema `CHECK` constraints. |
| **TB-4: File Upload & Path Traversal** | A01 / A04 / A08 | Polyglot uploads, oversized DoS payloads, or `../` disk writes/deletes. | Store uploads solely in git-ignored `server/uploads/` as `<uuid>.<safeExt>`; enforce `≤10 MB`/file and `≤3` files/message; verify declared MIME **and** magic bytes (PNG/JPEG/WEBP/PDF); assert resolved path stays within upload root; cascade disk cleanup on delete/abort. |
| **TB-5: Input & Model Allow-List** | A04 / A05 | Mass assignment, invalid params, or calling deprecated (`404`) / zero-quota (`429`) models. | Validate every route param, query, and body with `Zod` at Express edge; enforce `modelId` against curated verified Free-Tier allow-list (`models/gemini-3.5-flash-lite`, `models/gemini-3-flash-preview`, `models/gemini-3.1-flash-lite`); reject unlisted IDs (`400 VALIDATION_ERROR`; `422` reserved for `SAFETY_BLOCKED`). |
| **TB-6: Rate Limiting & Duplicate Lock** | A04 | Rapid Free-Tier quota exhaustion and race-condition double submits. | Apply `express-rate-limit` on `/api/v1/*` with tighter window on `/messages/stream` and `/regenerate`; enforce client + server per-conversation in-flight lock preventing duplicate concurrent submits. |
| **TB-7: Edge Hardening, Timeouts & Error Hygiene** | A05 / A09 / A10 | Header attacks, cross-origin abuse, hanging connections, and info leaks. | Apply `helmet` security headers and strict local-origin `CORS`; enforce `30s` upstream `AbortSignal.timeout(30000)`; normalize all errors through `ErrorClassifier` into `{ error: { code, message, retryable } }` with zero stacks, SQL, paths, or secrets. |

---

## 2. Locked Post-Stack TypeScript / React / Node Coding Conventions (`ADR-006`)

All handwritten source and test files created from Phase 3/4 onward MUST obey these locked rules:

### 2.1 Hard Physical LOC Cap (Automated ESLint Gate)
- **Rule:** ESLint `max-lines: ['error', { max: 100, skipBlankLines: false, skipComments: false }]` applies to **every handwritten `.ts` and `.tsx` source and test file**.
- **Ledger Synchronization:** Every repository file (config, docs, source, test) is tracked with its exact `[System.IO.File]::ReadAllLines()` count in [`docs/LOC_LEDGER.md`](LOC_LEDGER.md).
- **Documentation Note:** Blueprint and Mermaid diagram docs remain clear and accurate without corrupting syntax to artificially compress line counts.

### 2.2 Strict TypeScript Discipline
- Compiler options locked: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitReturns": true`, `"noFallthroughCasesInSwitch": true`, `"exactOptionalPropertyTypes": false` (or explicit union types).
- **Zero `any`:** `@typescript-eslint/no-explicit-any: "error"`. Use `unknown` + Zod/type guards at trust boundaries.

### 2.3 Module Format & Naming Standards
- **ESM & Named Exports Only:** `"type": "module"`; use **named exports** everywhere (no `export default` in handwritten application modules; framework config files exempt only where tool-mandated).
- **File Naming:**
  - Non-component `.ts` modules: `kebab-case.ts` (e.g., `chat-orchestrator.ts`, `error-classifier.ts`, `gemini-provider.ts`).
  - React components: `PascalCase.tsx` (e.g., `ChatViewport.tsx`, `AttachmentChip.tsx`).
  - Test files: `<module-name>.test.ts` / `<ComponentName>.test.tsx`.
- **Symbol Naming:**
  - Port/contract interfaces: `I`-prefixed `PascalCase` (`IAiProvider`, `IConversationRepository`, `IAttachmentStore`).
  - Types/Classes: `PascalCase`; variables/functions/hooks: `camelCase`; module constants: `UPPER_SNAKE_CASE`.

### 2.4 Prettier Formatting & Line Endings
- **Locked `.prettierrc`:** `tabWidth: 2`, `singleQuote: true`, `semi: true`, `trailingComma: "all"`, `printWidth: 100`, `endOfLine: "lf"`.
- **Cross-OS Git Line Endings:** `.gitattributes` enforcing `* text=auto eol=lf` will be added during scaffolding (`4.1`) to eliminate Windows CRLF warnings.

### 2.5 Testing & Git Governance
- **Testing Stack:** `Vitest` (unit + runner), `supertest` (Express REST & SSE contract tests), and `@testing-library/react` (UI behavior & accessibility tests), using mocked `IAiProvider` stubs to preserve Free-Tier quota.
- **Git Workflow:** Conventional Commits (`feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `build`), atomic commits, PowerShell 5.1 safe commands (`;` chaining, quoted paths), clean `git status`, and pre-commit secret-pattern scan.
