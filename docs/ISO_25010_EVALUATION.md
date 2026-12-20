# ISO/IEC 25010 Software Quality Evaluation Matrix (`8.3` Certified)

**Date:** 2026-12-20  
**Evaluated Release Baseline:** Commit `d54b918` (Codebase HEAD `0516769`)  
**Reference Standard:** ISO/IEC 25010:2011 / 25010:2023 Product Quality Model mapped to `NFR-01`–`NFR-08` in [`docs/SRS.md`](SRS.md)

---

## 1. Eight-Characteristic Quality Evaluation Matrix

| ISO/IEC 25010 Characteristic | Mapped NFR(s) | Objective Criterion | Verified Evidence & Empirical Metrics | Rating |
|---|---|---|---|---|
| **1. Functional Suitability** | `NFR-08`, `FR-01`–`FR-14` | Complete MVP (`F-01`–`F-08`) + approved Stretch (`F-09`) with 100% bidirectional traceability and `0` open defects. | All 14 FRs implemented and mapped in [`docs/RTM.md`](RTM.md); `F-01`–`F-09` verified (`F-10`/`F-11` formally deferred); `DEF-001` fixed & re-verified (`0` open defects); 5 doc drifts reconciled in `9.1`. | **PASS** *(final user browser walkthrough pending)* |
| **2. Performance Efficiency** | `NFR-01` | Local SQLite CRUD `≤300 ms`; live `models/gemini-3.5-flash-lite` median TTFC `≤3.0 s`; clean production bundle (`0` `>500 kB` warnings). | File-backed SQLite (WAL) CRUD medians: **`1.26 ms – 3.07 ms`** (`max 55.83 ms` cold). Live SSE TTFC: 3-turn median **`2277.62 ms` (`2.28 s`)**, 4-run combined median **`2503.17 ms` (`2.50 s`)** (cold-start spike `4981.06 ms` noted; local server overhead `<20 ms`). Vite bundle: **`167.14 kB` gzip** (`0` warnings). | **PASS** |
| **3. Compatibility** | `NFR-06` | Runs cleanly on Windows 11 PowerShell 5.1, Node.js v24 LTS, directory paths with spaces (`...\gemini clone`), and modern browsers. | Full build, `87/87` offline tests, `5/5` live tests, empirical probes, and Phase `9.2` clean `git clone` → `npm ci` → `typecheck` → `test` → `build` verified on Windows PowerShell 5.1 with `.gitattributes` LF line endings. | **PASS** *(live browser check pending user walkthrough)* |
| **4. Usability & Accessibility** | `NFR-05`, `FR-13` | Keyboard-navigable composer (`Enter`/`Shift+Enter`, `Esc`), ARIA labels (`aria-expanded`), responsive desktop (`≥1280px`) & mobile (`375px`), persistent Light/Dark theme, clear manual. | Verified via `composer-and-theme.test.tsx`, `sidebar-crud.test.tsx`, `thinking-accordion.test.tsx`, `attachments-ui.test.tsx`, `error-recovery.test.tsx`, and [`docs/USER_MANUAL.md`](USER_MANUAL.md). | **AUTOMATED PASS** *(manual visual check pending)* |
| **5. Reliability** | `NFR-03`, `FR-04`, `FR-14` | Explicit `30s` timeouts, clean abort persistence (`status='stopped'`), `429`/`422`/`504` classification, duplicate-submit protection, non-destructive Retry recovery. | Verified via `stream-abort.unit.test.ts`, `error-classifier.unit.test.ts`, `rate-limiter.api.test.ts`, `edge-resilience.api.test.ts`, `title-service.unit.test.ts` (`429` fallback), and `error-recovery.test.tsx` (`inFlightRef` lock + Retry). | **PASS** |
| **6. Security** | `NFR-02`, `FR-09`, `FR-11`, `FR-14` | All 7 OWASP Top 10 / ASVS trust boundaries enforced; `0` real secrets in Git history, HEAD, or `client/dist/`; `npm audit` triaged. | Certified in [`docs/SECURITY_AUDIT.md`](SECURITY_AUDIT.md): `DOT_ENV_EXISTS=false`, `0` real secrets, `0` `dangerouslySetInnerHTML`, `0` `stored_name` client leaks, `100%` `?` SQL binding, magic-byte validation, `helmet`/CORS/`1mb` cap, `0` exploitable critical runtime advisories (`1` Low/Info `TB-6` server-mutex note). | **PASS** |
| **7. Maintainability** | `NFR-04`, `NFR-07` | `≤100` physical LOC cap on 100% of handwritten files, strict TS (`0` `any`), ESLint/Prettier green, `0` circular imports, high testability. | Certified in [`docs/SECURITY_AUDIT.md`](SECURITY_AUDIT.md) & [`docs/LOC_LEDGER.md`](LOC_LEDGER.md): **`175/175`** handwritten files `≤100` LOC (`0` violations; max `100`), `0` circular imports, `12/12` coding standards green, `87/87` offline + `5/5` live Vitest suites green. | **CERTIFIED PASS** |
| **8. Portability** | `NFR-06`, `ADR-003` | Zero native C++ addon builds, single-command `npm ci`, embedded database, isolated `IAiProvider` adapter for future model/provider swaps. | Built-in Node v24 `node:sqlite` (`DatabaseSync`) eliminates `node-gyp`/C++ toolchains; `.gitattributes` enforces LF across Windows/macOS/Linux; `IAiProvider` decouples `@google/genai` cleanly. | **PASS** |

---

## 2. Overall ISO/IEC 25010 Readiness Verdict

- **Automated, Empirical & Audit Quality Gates:** **8 / 8 characteristics PASS** (`0` open defects, `0` LOC violations, `0` real secrets, `0` circular imports).
- **Remaining Human Gate:** Brief interactive manual browser walkthrough (checklist in [`docs/QA_REPORT.md`](QA_REPORT.md#6-manual-browser-verification-checklist-for-user)) prior to Phase `9.4` / Phase `10` final sign-off.
