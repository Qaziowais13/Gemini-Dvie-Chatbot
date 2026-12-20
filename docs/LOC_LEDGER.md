# Project-Wide Physical LOC Compliance Ledger

**Policy (`ADR-006` / `3.1`):** Every tracked repository file is recorded with its exact verified physical line count (`[System.IO.File]::ReadAllLines()`). All `handwritten source`, `test source`, and `config` files MUST stay strictly `≤ 100` physical lines (ESLint `max-lines: 100` with `skipBlankLines: false, skipComments: false` enforced across `.ts`/`.tsx`). `package-lock.json` is tracked under prior Gate `3.4` approval as a generated lockfile exception.

**Last Verified:** 2026-12-20 (Phase `5.2` / `Slice B` — Context Assembler, SSE Streaming, Stop/Abort & Regenerate)  
**Handwritten Source / Test / Config Violations (`> 100` LOC):** `0`

## Tracked File Audit (`105` Tracked Files)

| File Path | Category | Physical LOC | Applicable Policy | Compliance Status |
|---|---|---:|---|---|
| `.env.example` | `config` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.gitattributes` | `config` | 1 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.gitignore` | `config` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.prettierignore` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `.prettierrc` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `README.md` | `documentation` | 59 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `client/index.html` | `handwritten source` | 12 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/package.json` | `config` | 27 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/App.tsx` | `handwritten source` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/main.tsx` | `handwritten source` | 16 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/global.css` | `handwritten source` | 19 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/src/styles/tokens.css` | `handwritten source` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tests/scaffold.test.tsx` | `test source` | 13 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/tsconfig.json` | `config` | 11 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/vite.config.ts` | `config` | 15 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `client/vitest.config.ts` | `config` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `docs/ADRS.md` | `documentation` | 124 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/API_CONTRACTS.md` | `documentation` | 87 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ARCHITECTURE.md` | `documentation` | 150 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/FEATURE_CATALOGUE.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/LOC_LEDGER.md` | `documentation` | 125 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/MODULAR_BLUEPRINT.md` | `documentation` | 105 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/PROMPT_LOG.md` | `documentation` | 107 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/RTM.md` | `documentation` | 35 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AND_CONVENTIONS.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SRS.md` | `documentation` | 58 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TASK_CHECKLIST.md` | `documentation` | 45 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TEST_PLAN.md` | `documentation` | 52 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/UML_DIAGRAMS.md` | `documentation` | 270 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/VERTICAL_SLICE_PLAN.md` | `documentation` | 48 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `eslint.config.mjs` | `config` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `package-lock.json` | `generated lockfile` | 6745 | Generated Exception | `USER-APPROVED GENERATED EXCEPTION (Gate 3.4)` |
| `package.json` | `config` | 29 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/package.json` | `config` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/ai-provider.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/chunk-filter.ts` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/gemini-provider.ts` | `handwritten source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/gemini-request-builder.ts` | `handwritten source` | 44 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/ai/model-registry.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/app.ts` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/bootstrap.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/env.ts` | `handwritten source` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/logger.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/redact.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/chat-controller.ts` | `handwritten source` | 74 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/conversation-controller.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/health-controller.ts` | `handwritten source` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/models-controller.ts` | `handwritten source` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/sse-writer.ts` | `handwritten source` | 62 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/db/database.ts` | `handwritten source` | 19 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/db/schema.ts` | `handwritten source` | 71 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/app-error.ts` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/error-classifier.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/upstream-error-matcher.ts` | `handwritten source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/index.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/middleware/error-middleware.ts` | `handwritten source` | 33 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/attachment-repo.ts` | `handwritten source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/conversation-repo.ts` | `handwritten source` | 67 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/interfaces.ts` | `handwritten source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/message-repo.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/repositories/row-mappers.ts` | `handwritten source` | 68 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/routes/api-routes.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/chat-orchestrator.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/context-assembler.ts` | `handwritten source` | 23 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/conversation-service.ts` | `handwritten source` | 91 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/regenerate-service.ts` | `handwritten source` | 47 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/stream-turn-runner.ts` | `handwritten source` | 83 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/services/stream-turn-types.ts` | `handwritten source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/storage/upload-store.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-live.smoke.test.ts` | `test source` | 57 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-stream-validation.api.test.ts` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chat-stream.api.test.ts` | `test source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chunk-filter.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/context-assembler.unit.test.ts` | `test source` | 53 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/conversation-repo.unit.test.ts` | `test source` | 77 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/conversations.api.test.ts` | `test source` | 82 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/env.unit.test.ts` | `test source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/error-classifier.unit.test.ts` | `test source` | 80 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/gemini-live.smoke.test.ts` | `test source` | 41 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/health.api.test.ts` | `test source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/fake-ai-provider.ts` | `test source` | 66 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/sse-parser.ts` | `test source` | 21 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/helpers/test-app.ts` | `test source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/logger.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/message-repo.unit.test.ts` | `test source` | 88 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/model-registry.unit.test.ts` | `test source` | 49 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/models.api.test.ts` | `test source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/regenerate.api.test.ts` | `test source` | 69 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scaffold.test.ts` | `test source` | 11 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/sse-writer.unit.test.ts` | `test source` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/stream-abort.unit.test.ts` | `test source` | 70 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/upload-store.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.build.json` | `config` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/package.json` | `config` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/api.ts` | `handwritten source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/index.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/models.ts` | `handwritten source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/sse.ts` | `handwritten source` | 47 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tests/contracts.test.ts` | `test source` | 56 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.build.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `tsconfig.base.json` | `config` | 14 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |

## Summary Totals

- **Total Tracked Files:** `105` (`44` handwritten source, `25` test source, `20` config, `1` generated lockfile, `15` documentation)
- **Handwritten Source / Test / Config Physical LOC:** `4039` (`2252` source + `1439` test + `348` config; max `91` LOC in `message-repo.ts` & `conversation-service.ts`; `0` violations)
- **Documentation Physical LOC:** `1408` (`README.md` + `14` files in `docs/`)
- **Generated Lockfile Physical LOC:** `6745` (`package-lock.json` — `USER-APPROVED GENERATED EXCEPTION (Gate 3.4)`, untouched in `5.2`)
- **Grand Total Physical LOC (All `105` Tracked Files):** `12192`
- **Secret-Scan Status:** `PASS` (`0` real keys/tokens; `.env` absent; `.env.example` placeholder `<GEMINI_API_KEY>` only)
