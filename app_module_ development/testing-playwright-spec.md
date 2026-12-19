# `@epicscrum/testing` — Playwright & Vitest Execution Specification

**Status:** Ratified  
**Date:** 2026-11-17  
**Companion Documents:**  
- [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)  
- [functional-scoping-apps-and-modules.md](./functional-scoping-apps-and-modules.md)  
- [agent-framework-spec.md](./agent-framework-spec.md)

---

## 1. Purpose & Time Budgets

`@epicscrum/testing` is a single unified public npm package (`@epicscrum/testing`, exporting `./vitest` and `./playwright`) that standardizes unit, integration, and end-to-end verification across all `@epicscrum/*` applications.

With **1 Playwright worker** (`workers: 1`), execution is governed by strict runtime ceilings:
- **Loop 1 (Builder / Feature Loop):** Scoped strictly to files and routes created or modified by the active Epic.
- **Tier A — Epic → Staging Gate (`≤ 15 minutes`, 1 worker):** Affected scope + Dashboard visual/ADR matrix + `@critical` smoke.
- **Tier B — Staging → Main Release Gate (`≤ 30 minutes`, 1 worker):** Full route & user-journey coverage via **Seeded Stratified Rotation**.

---

## 2. Two-Tier Gate & Seeded Stratified Sampling

To avoid combinatorial explosion (`Pages × Viewports × Themes × Brand Sync`) while guaranteeing reproducibility and 100% route/journey coverage on release:

### 2.1 Tier A: Epic → Staging (`≤ 15 min`, 1 worker)
1. **Affected Scope (100%):** All pages and user journeys mapped to the Epic's `allowed_files` / touched routes.
2. **Design & ADR Anchor (Always Included):** The **Dashboard** across:
   - `desktop`, `tablet`, `mobile`
   - `dark-mode` (desktop)
   - `brand-sync` (desktop)
   This ensures every Epic is visually verified against `DESIGN.md` and architectural layout rules.
3. **Critical Smoke (`@critical`):** Core auth, navigation, and revenue/compliance sanity paths.

### 2.2 Tier B: Staging → Main Release (`≤ 30 min`, 1 worker)
1. **100% Route & Journey Floor:** Every registered page and every registered user journey runs **at least once** (never skipped).
2. **Critical Full Matrix (`@critical`):** Dashboard and primary editors/previews run the full `(desktop, tablet, mobile, dark-mode, brand-sync)` matrix.
3. **Seeded Stratified Rotation (Non-Critical Pages):**
   - A deterministic seed (defaulting to release tag or `YYYY-MM-DD`, recorded in `run-manifest.json` and replayable via `--seed=<value>`) assigns each non-critical page a rotated `(viewport, theme, brandSync)` tuple.
   - Across consecutive releases, 100% of the Cartesian matrix is covered without blowing the 30-minute single-worker budget.
4. **Companion Phase 4 Security Gate:** Before `develop` → `main` promotion, deploy updated Firestore/Storage rules to staging *prior* to Tier B and complete the [Phase 4 Two-Layer Security Gate](./phase4-security-gate-spec.md) (`@epicscrum/codesentry` manifest + read-only `security-audit` / `firebase-security-rules-auditor`, zero open `P0`/`P1`).

---

## 3. Single-Worker Performance & Quality Rules

1. **Visit Once, Toggle In-Place:** For `dark-mode` and `brand-sync` on desktop, load the page once, capture Light `.webp`, toggle the `dark` class / Brand Sync CSS variables in-page, wait one animation frame, and capture the second `.webp` (~300ms vs. ~15s reload).
2. **Shared `storageState` + API Seeding:** Authenticate once in global setup; seed test records via API/emulator helpers rather than driving login/setup through the UI in `beforeEach`.
3. **L48 Double-Anchor Waits Only:** Never use `networkidle` or `waitForTimeout()`. Wait strictly for loading skeleton/spinner clearance + domain heading visibility.
4. **L49 `BasePage` POM & L42 Hydration:** Enforce `this.scope = page.locator("main")` in Page Objects and hydration-safe navigation assertions.
5. **Console & Network Error Gate:** `run-manifest.json` logs all `console.error` and unexpected `4xx`/`5xx` responses; Tier B fails on unapproved `4xx`/`5xx` console errors.

---

## 4. Epic-Based Output Folder Structure

Playwright evidence bundles are grouped by **Epic** for Tier A runs and under **`_releases/`** for Tier B release runs:

```text
Playwright/
├── _releases/
│   └── 2026-11-20_Run-01_main-release_v1.10.0_PASS/
│       ├── 00-viewport-sweep/
│       │   ├── desktop/
│       │   ├── tablet/
│       │   ├── mobile/
│       │   ├── dark/
│       │   └── brand-sync/
│       ├── workflows/
│       ├── index.html
│       └── run-manifest.json          # includes seed, tier, durationMs, matrixCoverage, consoleErrors
└── epic-auth-002-identity-management/
    └── 2026-11-17_Run-01_gate_PASS/
        ├── 00-viewport-sweep/         # Affected routes + Dashboard matrix
        ├── workflows/                 # Affected journeys + @critical
        ├── index.html
        └── run-manifest.json
```

---

## 5. Tiered Dummy Data & Edge-Case Fixtures (`@epicscrum/testing/fixtures`)

Test data is deterministic and split into two named packs so visual diffs stay clean while layout and encoding bugs are caught early:

1. **Baseline Realistic Pack:**
   - Valid South African organisation names, 10-digit VAT numbers (`4xxxxxxxxx`), realistic line items, and standard ZAR amounts.
2. **Adversarial Edge-Case Pack (3 Fixed Boundary Personas):**
   - `LONG_OVERFLOW`: Ultra-long company, contact, and line-item strings to test table wrapping, ellipsis truncation, and PDF page breaks.
   - `SYMBOLS_AND_ESCAPE`: Accented characters, `&`, `'`, `"`, `€`, `£`, `R`, `©`, `™`, and `<script>test</script>` to verify encoding, PDF/CSV rendering, and XSS escaping.
   - `MATH_BOUNDARY`: `R 0.00`, `R 9,999,999.99`, fractional quantities (`0.333`), and 15% VAT half-cent rounding boundaries.

### Fixture Usage by Tier
- **Tier A (Epic → Staging):** Inject relevant edge-case personas into the Epic's affected forms and views.
- **Tier B (Staging → Main):** Run the **Baseline Pack** across all routes/journeys + a **seeded representative sample** of the Adversarial Pack on key rendering surfaces (Dashboard, Data Tables, PDF/Document Previews).
