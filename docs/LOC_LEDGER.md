# Project-Wide Physical LOC Compliance Ledger

**Policy (`ADR-006`):** Every repository file is tracked with its exact verified physical line count (`[System.IO.File]::ReadAllLines()`). All configuration files and all handwritten `.ts`/`.tsx` source & test files MUST stay strictly `≤ 100` physical lines (enforced via ESLint `max-lines: 100` with `skipBlankLines: false, skipComments: false` starting Phase 3/4). Architecture/UML documentation files are kept crisp and audited transparently without corrupting Mermaid diagrams.

**Last Verified:** 2026-12-20 (Phase `2.5` — Architecture Blueprint Sync)  
**Handwritten Source / Test Files (`.ts`/`.tsx`):** `0` (None permitted in Phase 1–2)

## Tracked File Audit (13 Tracked Files)

| File Path | Category | Physical LOC | Applicable Policy | Compliance Status |
|---|---|---:|---|---|
| `.gitignore` | `config` | 60 | ≤ 100 LOC Hard Cap | `PASS (≤100)` |
| `README.md` | `documentation` | 59 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ADRS.md` | `documentation` | 124 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/API_CONTRACTS.md` | `documentation` | 87 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/ARCHITECTURE.md` | `documentation` | 150 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/FEATURE_CATALOGUE.md` | `documentation` | 93 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/LOC_LEDGER.md` | `documentation` | 32 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/PROMPT_LOG.md` | `documentation` | 61 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/RTM.md` | `documentation` | 35 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SECURITY_AND_CONVENTIONS.md` | `documentation` | 50 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/SRS.md` | `documentation` | 58 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/TASK_CHECKLIST.md` | `documentation` | 49 | Tracked (Docs Exempt) | `TRACKED (Docs)` |
| `docs/UML_DIAGRAMS.md` | `documentation` | 270 | Tracked (Docs Exempt) | `TRACKED (Docs)` |

## Summary Totals

- **Total Tracked Files:** `13` (`1` config, `12` documentation, `0` handwritten source, `0` handwritten test)
- **Total Physical Lines:** `1128`
- **Config / Source / Test Violations (> 100 LOC):** `0`
- **Documentation Files Audited:** `12` (`README.md` + `11` files in `docs/`, including 5 intact Mermaid UML diagrams)
- **Secret-Scan Status:** `PASS` (`0` real keys/tokens; placeholders `<GEMINI_API_KEY>` only)
