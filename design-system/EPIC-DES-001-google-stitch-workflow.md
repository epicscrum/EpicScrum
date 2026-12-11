# EPIC-DES-001: EpicScrum Suite Design System & Google Stitch Workflow

**Status:** `ready` — v2.0 (2026-12-11): Subtask 0 explore test added; source-of-truth flow and archetype mapping ratified
**Owner:** Suite Design / Architect (PO Colin)
**Master Constitution:** [DESIGN.md](./DESIGN.md) (v2.0.0-rc.1)
**Package Source of Truth:** [`EPIC-DES-002`](./EPIC-DES-002-design-canon-package.md) (`@epicscrum/design-canon`)
**Programme:** Invoice-Manager `docs/reference/suite-conformance-programme.md` (`REF-SUITE-001`)

---

## Goal

Use **Google Stitch** (`stitch.withgoogle.com`) as the **design studio** for all EpicScrum suite apps (`Invoice-Manager`, `ContactManager`, `HomeInvestor`, `Home-Investor-Auth-Gatekeeper`, `BillSplitter`). It is the place to explore palettes and layouts and to approve new screens, seeded from the suite canon so every new screen aligns visually without copy-paste code drift.

---

## Source-of-Truth Rule (ratified 2026-12-11)

- **`@epicscrum/design-canon` is the single source of truth.** It holds `DESIGN.md`, the tokens, the page archetypes and the icon allowlist. Components live in `@epicscrum/ui`, `@epicscrum/wizard-kit`, `@epicscrum/email-kit` and `@epicscrum/document-engine`.
- **Stitch is the studio, never the source.** The flow is one-way:
  1. Package `DESIGN.md` + tokens are imported into Stitch.
  2. Palettes and layouts are explored and approved in Stitch.
  3. The approved change lands as a **PR to `@epicscrum/design-canon`** (tokens and/or `DESIGN.md`).
  4. The package is released.
  5. `ecosystem:sync` opens a PR in each app.
  6. Each app's CodeSentry and Playwright gates verify the change.
- Raw Stitch-generated HTML/JSX is **never** pasted into production pages.

---

## Subtasks

### 0. Explore Test (do first; time-boxed to one session)

**Purpose:** prove what Stitch can and cannot do with our canon *before* building any process around it. This is run by Colin in the browser; Browser Gemini may assist.

**▶ Run sheet & results template:** [`stitch/STITCH-EXPLORE-TEST.md`](./stitch/STITCH-EXPLORE-TEST.md). The seed pack is staged in [`stitch/`](./stitch/): the `design-system.html` showcase plus desktop and mobile PNGs. The list below is kept for reference.

**Seed pack (prepared by Claude Code):**
- [`DESIGN.md`](./DESIGN.md) v2.0.0-rc.1 (token front matter + rules).
- Six Invoice-Manager reference screenshots, from the latest Playwright Review Workbench run (`C:\Users\colin\Downloads\Firebase Studio\Invoice Manager\Playwright\<latest run>\`), at desktop and 375px mobile:
  1. Dashboard
  2. `DataTableEngine` ledger (`/invoices`)
  3. `UnifiedWizardConductor` step (`/clients/create`)
  4. Centred `<Dialog>` modal
  5. A4 document preview (850px canvas)
  6. Commission `/bills` capture inbox (to compare against the persona drift)

**Test questions (record a Yes / Partial / No and a note for each):**

| # | Question | Why it matters |
|---|---|---|
| T1 | Does Stitch import `DESIGN.md` (token front matter) and apply colours, fonts and radii faithfully? If not, what input does it accept (pasted theme, screenshots only)? | Decides how the package seeds Stitch. |
| T2 | Generate a **directory-ledger** screen (e.g. Contact-Manager contacts list). Does it respect the 2×2 mobile KPI grid, page padding, label atom and radius hierarchy? | Tests archetype fidelity. |
| T3 | Generate the **Commission receipt-capture** screen (`J-COM-001`, mobile, one-handed). Is the result closer to the canon than the current persona build? | Tests Stitch as a drift corrector. |
| T4 | Change the brand palette in Stitch (e.g. persona accent). Can the change be **exported as tokens** (JSON/CSS variables) rather than only as code or images? | Decides how approved changes become a package PR. |
| T5 | Dark mode and Brand Sync: can one design show light, dark and an organisation accent? | The canon requires all three. |
| T6 | What does Stitch export (Figma, HTML, image, DESIGN.md)? Is any export suitable as a reviewable artefact to store under `docs/design/`? | Defines the approval artefact. |
| T7 | Does Stitch invent off-canon patterns (decorative icons, Sheets, native selects)? | Defines what reviewers must check for. |

**Exit criteria:** answers to T1–T7 are recorded in `design-system/stitch-explore-test-results.md`, with a recommendation on (a) the seeding method, (b) the change-export method, and (c) whether the Screen Design Gate below needs adjusting. EPIC-DES-002's token format is confirmed against T1 and T4 before its build starts.

### 1. Seed the Google Stitch Master Project

- Import `DESIGN.md` (via the method proven in T1) into the `EpicScrum` Stitch project.
- Upload the six reference screenshots, labelled with their **archetype** (`dashboard`, `directory-ledger`, `entity-wizard`, `capture-inbox`, …).
- Re-seed whenever `@epicscrum/design-canon` publishes a minor or major release (package changelog lists "Stitch re-seed required").

### 2. Screen Design Gate (new sections & new apps)

Before implementing any new screen in any suite app:
1. **Declare the archetype** of the screen (from `archetypes.json`). A screen that fits no archetype is a canon gap → grill Colin → archetype amendment PR first.
2. Generate and approve the layout in Stitch against the master project.
3. Save the approved artefact (per T6) under `docs/design/<route>/` in the target app repo.
4. Map each UI region to its package component and tokens. Anything with no package equivalent is flagged in the epic as either a new component request or an approved local exception.
5. **Palette or token changes** found in Stitch become a PR to `@epicscrum/design-canon`, never a local override.

### 3. Automated Verification

Every implemented screen is verified by:
- `@epicscrum/codesentry` `designSystem` rules, including the archetype contract rule (`EPIC-SUITE-001`);
- the Playwright archetype conformance pack (structural fingerprint vs the reference route) across desktop, tablet, mobile, dark mode and Brand Sync.

Stitch screenshots are **not** used as pixel baselines.
