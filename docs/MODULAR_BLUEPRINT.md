# Modular Build Blueprint & Workspace Map — Phase 3 (`3.1`)

**Status:** Approved (`3.1`) | **Prerequisite:** Phase 3 Exit Gate & Build Authorization required before scaffolding (`4.1`).  
**Repository State:** Blueprint documentation only (**zero `package.json`, zero `.gitattributes`, zero installed packages, zero source/test code yet**).

---

## 1. Approved npm Workspaces Layout (`shared/`, `server/`, `client/`)

Beginning in `Slice 0A [4.1]`, the repository will use **npm Workspaces** under a single root `package.json` with three isolated TypeScript ESM packages (`"type": "module"`):

```text
/ (workspace root)
├── .gitignore                  (config — existing, 60 LOC)
├── .gitattributes              (added in 4.1: * text=auto eol=lf)
├── .env.example                (added in 4.1: GEMINI_API_KEY=<GEMINI_API_KEY>)
├── package.json                (npm workspaces: ["shared", "server", "client"])
├── package-lock.json           (generated exception — requires prior user approval in 4.1)
├── tsconfig.base.json          (strict TS baseline — ADR-006)
├── eslint.config.mjs           (flat ESLint with max-lines: 100 & zero any)
├── .prettierrc                 (2 spaces, ', ;, trailingComma: all, width 100, lf)
├── vitest.config.ts            (workspace test projects)
├── docs/                       (14 living & blueprint documentation files)
├── shared/                     (@gemini-clone/shared — pure contracts, zero I/O)
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts            (named re-exports)
│       ├── models.ts           (verified Free-Tier allow-list & model metadata)
│       ├── errors.ts           (ErrorCode union & ApiErrorEnvelope)
│       ├── chat-types.ts       (Conversation, Message, Attachment DTOs & statuses)
│       ├── sse-events.ts       (meta, delta, title, done, error payloads)
│       └── schemas.ts          (shared Zod schemas: UUID, title, modelId, prompt)
├── server/                     (@gemini-clone/server — Express/TS layered monolith)
│   ├── package.json
│   ├── tsconfig.json
│   ├── uploads/                (runtime binary store — git-ignored)
│   ├── src/
│   │   ├── index.ts            (server startup & graceful shutdown)
│   │   ├── app.ts              (Express app factory — testable via supertest)
│   │   ├── config/env.ts       (Zod server env parsing; reads GEMINI_API_KEY)
│   │   ├── errors/             (app-error.ts, error-classifier.ts)
│   │   ├── db/                 (database.ts [node:sqlite WAL+FK], migrations.ts)
│   │   ├── storage/            (magic-bytes.ts, upload-store.ts [IAttachmentStore])
│   │   ├── ai/                 (ai-provider.interface.ts, gemini-provider.ts, thought-filter.ts)
│   │   ├── repositories/       (conversation-repo.ts, message-repo.ts, attachment-repo.ts)
│   │   ├── services/           (conversation-service.ts, attachment-service.ts,
│   │   │                        context-assembler.ts, title-service.ts,
│   │   │                        chat-orchestrator.ts, stream-lock.ts)
│   │   ├── middleware/         (security-middleware.ts, upload-middleware.ts,
│   │   │                        validate-middleware.ts, error-middleware.ts)
│   │   ├── controllers/        (health-controller.ts, models-controller.ts,
│   │   │                        conversation-controller.ts, stream-controller.ts)
│   │   └── routes/             (api-router.ts, conversation-routes.ts)
│   └── tests/                  (unit/, integration/, security/, live/, helpers/)
└── client/                     (@gemini-clone/client — React + Vite SPA)
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts          (dev proxy /api -> server; zero VITE_ secrets)
    ├── index.html
    ├── src/
    │   ├── main.tsx, App.tsx
    │   ├── styles/             (tokens.css, layout.css, chat.css, composer.css)
    │   ├── api/                (http-client.ts, sse-client.ts, conversations-api.ts)
    │   ├── hooks/              (use-theme.ts, use-conversations.ts,
    │   │                        use-chat-stream.ts, use-attachments.ts)
    │   └── components/         (AppShell.tsx, Sidebar.tsx, ConversationItem.tsx,
    │                            HeaderBar.tsx, ModelSelector.tsx, ThemeToggle.tsx,
    │                            WelcomeScreen.tsx, ChatViewport.tsx, MessageBubble.tsx,
    │                            MarkdownContent.tsx, CodeBlock.tsx, MessageActions.tsx,
    │                            PromptComposer.tsx, AttachmentTray.tsx, ErrorBanner.tsx)
    └── tests/                  (components/, hooks/, security/, helpers/)
```

---

## 2. Acyclic Dependency Layering (Strict DAG)

All server imports MUST flow strictly downward without cycles:

```text
routes ──► controllers ──► services ──► repositories / ai / storage ──► db / errors / config
```

### Non-Negotiable Boundary Rules
1. **`shared/` Is Leaf-Only:** Both `server/` and `client/` may import `@gemini-clone/shared`; `shared/` NEVER imports from `server/`, `client/`, Express, SQLite, React, or `@google/genai`.
2. **Zero Client ↔ Server Cross-Imports:** `client/` communicates with `server/` strictly over HTTP `/api/v1` and `POST` SSE.
3. **Thin Controllers & Pure Services:** `controllers/` adapt Express `Request`/`Response` and SSE framing only; `services/` never import Express types and depend on ports (`IAiProvider`, `IAttachmentStore`) rather than concrete SDK/disk internals.
4. **No Upward Imports:** `db/`, `errors/`, and `config/` never import from `repositories/`, `services/`, `controllers/`, or `routes/`.

---

## 3. Proactive ≤100 Physical LOC Split Policy & Lockfile Exception

| Artifact Category | Hard Limit | Proactive Split Trigger | Enforcement |
|---|---|---|---|
| Handwritten `.ts` / `.tsx` source & test files | **≤ 100 physical LOC** | **85–90 physical LOC** | ESLint `max-lines: ['error', { max: 100, skipBlankLines: false, skipComments: false }]` + `docs/LOC_LEDGER.md` |
| Handwritten `.css` & config files | **≤ 100 physical LOC** | **85–90 physical LOC** | PowerShell `[System.IO.File]::ReadAllLines()` audit + `docs/LOC_LEDGER.md` |
| Living & blueprint `.md` docs | Tracked (Docs Exempt) | Keep concise & scannable | Exact counts in `docs/LOC_LEDGER.md`; never corrupt Mermaid diagrams |
| `package-lock.json` (generated in `4.1`) | **Pre-Identified Generated Exception** | N/A (machine-generated) | Excluded from ESLint; tracked as `generated-lockfile` in `LOC_LEDGER.md`; **requires prior user approval before `npm install` in `4.1`** |

### Decomposition Heuristics When Approaching 85–90 LOC
- **Backend Services/Controllers:** Extract pure transforms (e.g., `thought-filter.ts`, `context-assembler.ts`, `magic-bytes.ts`) into dedicated single-responsibility modules.
- **React Components:** Separate stateful orchestration hooks (`use-chat-stream.ts`) from presentational views (`ChatViewport.tsx`, `MessageBubble.tsx`, `CodeBlock.tsx`).
- **Stylesheets & Tests:** Split CSS by surface (`tokens`, `layout`, `chat`, `composer`) and split tests by behavior (`crud`, `stream-happy`, `stream-abort`, `security`).
