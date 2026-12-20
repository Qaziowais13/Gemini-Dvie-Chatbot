# Project-Wide Physical LOC Compliance Ledger

**Policy (`ADR-006` / `3.1`):** Every repository file is tracked with its exact verified physical line count (`[System.IO.File]::ReadAllLines()`). All configuration files and all handwritten `.ts`/`.tsx` source, test, and `.css` files MUST stay strictly `≤ 100` physical lines (proactive split trigger at `85–90` LOC; ESLint `max-lines: 100` active from `4.1`). Pre-identified generated `package-lock.json` requires prior user approval before `npm install` in `4.1`. Documentation files are tracked transparently without corrupting Mermaid diagrams.

**Last Verified:** 2026-12-20 (Phase `3.4` — Build Authorization Prep)  
**Handwritten Source / Test / Package Files:** `0` (None permitted before Phase 3 Exit Gate & `4.1`)

## Tracked File Audit (16 Tracked Files)

| File Path | Category | Physical LOC | Applicable Policy | Compliance Status |
|---|---|---:|---|---|
| `.gitignore` | `config` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `README.md` | `documentation` | 59 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ADRS.md` | `documentation` | 124 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/API_CONTRACTS.md` | `documentation` | 87 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ARCHITECTURE.md` | `documentation` | 150 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/FEATURE_CATALOGUE.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/LOC_LEDGER.md` | `documentation` | 35 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/MODULAR_BLUEPRINT.md` | `documentation` | 105 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/PROMPT_LOG.md` | `documentation` | 78 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/RTM.md` | `documentation` | 35 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AND_CONVENTIONS.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SRS.md` | `documentation` | 58 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TASK_CHECKLIST.md` | `documentation` | 43 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TEST_PLAN.md` | `documentation` | 52 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/UML_DIAGRAMS.md` | `documentation` | 270 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/VERTICAL_SLICE_PLAN.md` | `documentation` | 48 | Tracked (Docs Exempt) | `TRACKED (Docs)` |

## Summary Totals

- **Total Tracked Files:** `16` (`1` config, `15` documentation, `0` source, `0` test, `0` package/lockfile)
- **Total Physical Lines:** `1347`
- **Config / Source / Test Violations (> 100 LOC):** `0`
- **Documentation Files Audited:** `15` (`README.md` + `14` files in `docs/`, including 6 intact Mermaid diagrams)
- **Secret-Scan Status:** `PASS` (`0` real keys/tokens; placeholders `<GEMINI_API_KEY>` only)
