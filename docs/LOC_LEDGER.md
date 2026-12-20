# Project-Wide Physical LOC Compliance Ledger

**Policy (`ADR-006` / `3.1`):** Every tracked repository file is recorded with its exact verified physical line count (`[System.IO.File]::ReadAllLines()`). All `handwritten source`, `test source`, and `config` files MUST stay strictly `≤ 100` physical lines (ESLint `max-lines: 100` with `skipBlankLines: false, skipComments: false` enforced across `.ts`/`.tsx`). `package-lock.json` is tracked under prior Gate `3.4` approval as a generated lockfile exception.

**Last Verified:** 2026-12-20 (Phase `4.3` / `Slice 0C` — Isolated Gemini Adapter, Model Registry & Live Proof)  
**Handwritten Source / Test / Config Violations (`> 100` LOC):** `0`

## Tracked File Audit (`73` Tracked Files)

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
| `docs/LOC_LEDGER.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/MODULAR_BLUEPRINT.md` | `documentation` | 105 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/PROMPT_LOG.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/RTM.md` | `documentation` | 35 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AND_CONVENTIONS.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SRS.md` | `documentation` | 58 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TASK_CHECKLIST.md` | `documentation` | 44 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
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
| `server/src/app.ts` | `handwritten source` | 26 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/env.ts` | `handwritten source` | 35 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/logger.ts` | `handwritten source` | 38 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/config/redact.ts` | `handwritten source` | 55 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/health-controller.ts` | `handwritten source` | 10 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/controllers/models-controller.ts` | `handwritten source` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/app-error.ts` | `handwritten source` | 42 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/error-classifier.ts` | `handwritten source` | 63 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/errors/upstream-error-matcher.ts` | `handwritten source` | 75 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/index.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/middleware/error-middleware.ts` | `handwritten source` | 33 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/src/routes/api-routes.ts` | `handwritten source` | 26 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/chunk-filter.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/env.unit.test.ts` | `test source` | 58 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/error-classifier.unit.test.ts` | `test source` | 80 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/gemini-live.smoke.test.ts` | `test source` | 41 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/health.api.test.ts` | `test source` | 61 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/logger.unit.test.ts` | `test source` | 59 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/model-registry.unit.test.ts` | `test source` | 49 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/models.api.test.ts` | `test source` | 52 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tests/scaffold.test.ts` | `test source` | 11 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.build.json` | `config` | 7 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `server/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/package.json` | `config` | 20 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/api.ts` | `handwritten source` | 78 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/index.ts` | `handwritten source` | 39 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/models.ts` | `handwritten source` | 89 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/src/sse.ts` | `handwritten source` | 45 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tests/contracts.test.ts` | `test source` | 56 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.build.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/tsconfig.json` | `config` | 9 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `shared/vitest.config.ts` | `config` | 8 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `tsconfig.base.json` | `config` | 14 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |

## Summary Totals

- **Total Tracked Files:** `73` (`26` handwritten source, `11` test source, `20` config, `1` generated lockfile, `15` documentation)
- **Handwritten Source / Test / Config Physical LOC:** `1961` (`1074` source + `539` test + `348` config; max `89` LOC in `server/src/ai/gemini-provider.ts` & `shared/src/models.ts`; `0` violations)
- **Documentation Physical LOC:** `1361` (`README.md` + `14` files in `docs/`)
- **Generated Lockfile Physical LOC:** `6745` (`package-lock.json` — `USER-APPROVED GENERATED EXCEPTION (Gate 3.4)`, untouched in `4.3`)
- **Grand Total Physical LOC (All `73` Tracked Files):** `10067`
- **Secret-Scan Status:** `PASS` (`0` real keys/tokens; `.env` absent; `.env.example` placeholder `<GEMINI_API_KEY>` only)
