---
name: EpicScrum Suite Design System
version: 2.0.0
status: ACTIVE (C1–C3 ratified by Colin 2026-12-11; staged here until @epicscrum/design-canon ships)
last_updated: 2026-12-11
extracted_from: Invoice-Manager/docs/explanation/design.md (v1.9.0, incl. Control Parity, Single-Overlay Law and Rules 8–10)
source_of_truth: "@epicscrum/design-canon (EPIC-DES-002). Google Stitch is the design studio, never the source (EPIC-DES-001)."

tokens:
  colors:
    primary: "var(--brand-primary)" # Defaults to #875985 (Institutional Plum)
    surface: "var(--brand-surface)"
    border: "var(--brand-border)"
    background: "var(--background)"
    foreground: "var(--foreground)"
    muted: "var(--muted-foreground)"
    slate-light: "text-slate-400"
    slate-dark: "text-white/70"
    # Status families (HSL triples; light / dark). warning-* added 2026-12-11 (C3).
    info: { surface: "210 100% 96% / 210 100% 5%", border: "210 90% 90% / 210 100% 25%", foreground: "210 90% 40% / 210 100% 70%" }
    success: { surface: "150 60% 97% / 150 60% 5%", border: "150 50% 90% / 150 80% 20%", foreground: "150 80% 27% / 150 80% 60%" }
    warning: { surface: "48 100% 96% / 38 90% 6%", border: "45 93% 77% / 38 80% 25%", foreground: "32 95% 28% / 45 95% 62%" } # proposed; contrast-validated in EPIC-DES-002
    destructive: { surface: "0 100% 97% / 0 100% 5%", border: "0 100% 92% / 0 100% 25%", foreground: "0 84.2% 42% / 0 100% 65%" }

  shapes:
    radius-outer: "32px" # Top-level Cards/Headers
    radius-container: "20px" # Institutional: search bars, list containers, wells (C1 ratified 2026-12-11)
    radius-atomic: "12px" # Buttons/Inputs/Tabs (rounded-lg)

  typography:
    font-human: "Manrope"
    font-data: "JetBrains Mono"
    weight-black: 900
    tracking-institutional: "0.2em"

components:
  wizard-label:
    tag: "label"
    typography: "{typography.weight-black} uppercase {typography.tracking-institutional}"
    color-light: "{colors.slate-light}"
    color-dark: "{colors.slate-dark}"
    fontSize: "10px"

  wizard-grid-2col:
    tag: "div"
    display: "grid"
    columns: "md:grid-cols-2"
    gap: "32px" # gap-8

  wizard-input-well:
    tag: "Field"
    border: "2px"
    radius: "20px"
    wash: "transparent" # Enforced "No-Wash" Policy
    focus-border: "{colors.primary}"
    focus-bg-light: "white"
    focus-bg-dark: "slate-900"

  wizard-staging-canvas:
    tag: "div"
    width: "850px"
    background: "white"
    shadow: "0 50px 100px -20px rgba(0,0,0,0.15)"
    backdrop-blur: "backdrop-blur-2xl"
---

# EpicScrum Suite Design Constitution

## Overview

Built on **"Institutional Trust through Modern Precision."** Originating in `Invoice-Manager`, this constitution governs typography, colors, surfaces, elevation, interaction patterns, and email architecture across all EpicScrum suite applications (`Invoice-Manager`, `ContactManager`, `HomeInvestor`, `Home-Investor-Auth-Gatekeeper`, `BillSplitter`).

## Colors & Surface Law

- **The "No-Wash" Mandate:** Inactive input backgrounds remain `transparent` to eliminate tint fatigue.
- **Active State:** Only the `border` ignites with `--brand-primary` (`#875985` default) on focus or activation.
- **Field Colour-Wash Legend:** Forms opting into `validationWash` render `<FieldWashLegend />` beneath section headings (**Green** = Complete/Valid, **Grey** = Optional, **Red** = Required/Invalid).
- **Dark Mode Elevation:** Surfaces use `bg-slate-950` with `12%` alpha washes only where depth is required; typography uses `white` or `white/70`.

## Typography

- **Manrope (Institutional Face):** All UI navigation, labels, and branding. Labels use `900` weight (Black) with `0.2em` tracking.
- **JetBrains Mono (Data Truth):** Mandatory for financial amounts, document numbers, and prefixes.

## 1. Source of Truth & Change Flow

- This document, the machine-readable tokens and the page archetypes ship together in **`@epicscrum/design-canon`** (EPIC-DES-002). Apps consume the package; they do not keep their own copy.
- **One-way flow:** package `DESIGN.md` + tokens → imported into Google Stitch → explored and approved → change lands as a **PR to the package** → release → `ecosystem:sync` PR in each app → each app's CodeSentry and Playwright gates verify it. Never paste Stitch-generated code into production.
- Changes follow the provider law in `ARCH-ECOSYSTEM-001`: additive changes are minor releases; removing or changing a token or rule is a major release.

## 2. Component Jurisdictions

- **Universal Labels:** All field headers, branding labels and micro-metadata use the single `label` atom (Slate-400 / White-70).
- **Consolidated Grids:** All 2-column layouts use the standard `32px` (`gap-8`) spacing so wizard steps align vertically.

## 3. IoC Architecture & Interaction Law

Unless the Product Owner approves an explicit architectural departure:

- **Directory / Ledger Pages:** MUST use `<DataTableEngine />` (moving to `@epicscrum/ui`, EPIC-UI-001) on desktop, tablet and mobile. Ad-hoc HTML lists or custom tables are forbidden.
- **Dedicated Entity Create / Edit Flows:** MUST use `<UnifiedWizardConductor />` (`@epicscrum/wizard-kit`) with `<FieldWashLegend />` and live `validationWash`.
- **Single-Overlay Law:** centred `<Dialog>` is the **only** permitted overlay, for workflow, preview and drill-down alike. `<Sheet>` is reserved **exclusively** for the app shell's mobile navigation sidebar. There are no other exceptions. Modal bodies scroll inside the dialog (`min-h-0 flex-1 overflow-y-auto`) with pinned header and footer; `DialogContent` clamps to `90dvh`. Enforced by the CodeSentry `zero_drawer_sheet` rule.
- **Document Preview Wrapper:** every document view and preview renders inside the shared universal document preview and header wrapper (moving to `@epicscrum/document-engine`). Custom outer wrappers or ad-hoc header frames are forbidden.

## 4. Page Archetypes

Every route declares one archetype; each archetype defines required components, forbidden patterns, a layout contract and a canonical reference route. The catalogue (`archetypes.json`) is drafted in Invoice-Manager `EPIC-SUITE-001` Subtask A, ratified by Colin, and then shipped in `@epicscrum/design-canon`. Candidates: `directory-ledger`, `entity-wizard`, `detail-drilldown`, `dashboard`, `capture-inbox`, `settings`, `public`.

## 5. Control Parity, Mobile Density & Validation Washes

1. **Control parity: one Design System control per job.** No native controls in Design System forms.
   - Option lists → `Select`. Never a raw `<select>`.
   - Dates → `DatePicker` (`w-full` in grids; accent follows `--brand-primary`). Never `<input type="date">`.
   - Long or growable lists → a searchable Combobox. Custom entries pass a similarity guard so near-duplicates are not created silently.
   - Multi-line values (addresses) → `Textarea` (`rows={3}`), never a single-line `Input`.
2. **Mobile KPI density.** KPI rows are `grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4` with compact `p-3` cards below `sm` (2×2 on a phone). Page padding is `p-4 sm:p-6`; search is `w-full sm:max-w-xs`.
3. **Zero overflow below 400px.** Every grid track and flex child holding user text carries `min-w-0`; long values use `truncate` or `break-words`. Verified at 375px.
4. **Validation washes (opt-in exception to the No-Wash Mandate).** The default field stays `transparent`. A form may opt in through `Field`'s `validationWash` prop, which maps to tokens only:

   | Wash | Meaning | Tokens |
   | :--- | :--- | :--- |
   | `valid` (green) | Present and passes validation | `border-success-border bg-success-surface` |
   | `optional` (grey) | Empty and not required | `border-border/60 bg-muted/40` |
   | `invalid` (red) | Required and empty (shown on load) or failed validation | `border-destructive/40 bg-destructive/5` |
   | `drift` (amber, legend label "Review") | Scanned value differs from the stored record and needs a human check | `border-warning-border bg-warning-surface` |

   Colour is never the only signal: messages show after interaction or submit, and `data-validation-wash` is exposed for tests and assistive tooling. Forms auto-focus the first required field on mount. Every form, modal or wizard step that opts in MUST render `<FieldWashLegend />` beneath its section heading: Green = Complete, Grey = Optional, Red = Required / Invalid, Amber = Review.

   *Why amber, not brand (C3):* the brand colour changes per persona and organisation (plum, Commission teal, Rental indigo), so a brand-coloured status would mean different things in different apps. Status colours are fixed suite-wide; brand colour is for identity and focus only.

## 6. Colors & Surface Law

- **The "No-Wash" Mandate:** Inactive input backgrounds remain `transparent` to eliminate tint fatigue (validation washes in §5 are the only opt-in exception).
- **Active State:** Only the `border` ignites with `--brand-primary` (`#875985` default) on focus or activation.
- **Dark Mode Elevation:** Surfaces use `bg-slate-950` with `12%` alpha washes only where depth is required; typography uses `white` or `white/70`.
- **Token Sovereignty:** no raw hex, `rgb()` or arbitrary colour classes in app code; no arbitrary spacing (4px grid). Enforced by CodeSentry `raw_hex_colors` and `spacing_tokens`.
- **Persona / Brand Sync:** persona and organisation accents override CSS variables only (e.g. `[data-landing-persona]`, organisation `accent_color`); components never branch on persona for colour.

## 7. Typography

- **Manrope (Institutional Face):** All UI navigation, labels and branding. Labels use `900` weight (Black) with `0.2em` tracking.
- **JetBrains Mono (Data Truth):** Mandatory for financial amounts, document numbers and prefixes.
- **Central date formatting:** UI dates render as `DD MMM YYYY` (e.g. `03 Nov 2026`) through the shared formatter; raw ISO slices and `toLocaleDateString` are banned (CodeSentry `central_date_formatter`). Machine values may opt out with `// codesentry-allow: iso-date (reason)`.

## 8. Shapes, Elevation & Document A4 Canvas

- **Radius Hierarchy:** Sovereign / Outer (`32px`: dashboards, modals, wizards, top rail, main step cards), Institutional (`20px`: search bars, list containers, wells, selectors), Atomic (`12px`: buttons, inputs, selects, tabs). Atomic radii nest inside Sovereign radii.
- **Living showcase:** the visual reference is `design-system.html` (staged at `design-system/stitch/design-system.html`; generated from `tokens.json` once the package ships) and, in-app, the Super Admin page `/dev/design-system`, which must read the same tokens rather than hand-coded values.
- **Blueprint Mode:** Staging previews use `slate-50` (Light) or `slate-950` (Dark) with `backdrop-blur-2xl`, isolating an `850px` fixed-width A4 document canvas with a soft `0.15` alpha shadow.

## 9. Button Icon Governance

Labelled buttons MUST NOT carry decorative or redundant icons (e.g. a leading `+` on "Add", `<Save />` on "Save", `<Sparkles />`). Only established icon-to-use-case pairings are allowed: icon-only controls with `aria-label` and `title`, navigation and disclosure chevrons and arrows, and file, clipboard, hardware and security affordances. The reference allowlist is Invoice-Manager `design.md` Rule 10 until it ships as `icons.json` in `@epicscrum/design-canon`. Any new icon pairing needs Product Owner permission.

## 10. Transactional Email Architecture (`@epicscrum/email-kit`)

- **Brand Sync + YIQ Guard:** Header bar and CTA buttons mirror the organisation's `accent_color` (`#875985` default) with automatic YIQ luminance text contrast (`#ffffff` vs `#030711`).
- **Two-Tier Header:** uppercase muted category eyebrow + bold document number, to avoid prefix stutter.
- **Light/Dark Mode Defense:** Declares `color-scheme: light dark` meta tags and CSS media queries.

## 11. Ratified Conflict Decisions (Colin, 2026-12-11)

| ID | Conflict | Decision |
| :--- | :--- | :--- |
| C1 | Institutional radius: tokens said `24px`; live CSS (`--radius: 1.25rem`) and the `/dev/design-system` Geometry Oracle use `20px`. | **20px.** Token corrected; no app change needed. |
| C2 | Overlay rule: the v1.9.0 suite copy allowed `<Sheet>` for read-only drill-down; Invoice-Manager's Single-Overlay Law forbids it. | **Single-Overlay Law adopted suite-wide** (§3). |
| C3 | "Review" appeared as amber in the legend text but was implemented as the brand-coloured `drift` wash, with no amber token. | **Add `warning-*` status tokens (amber)** and map `drift` / "Review" to them (§5). Applying this in Invoice-Manager is a *visible* change and ships as its own small follow-up, outside the zero-visual-change adoption epic. |

## 12. Do's and Don'ts

- **DO** use South African English (e.g. _colour_, _organise_).
- **DO** use `sr-only` for accessibility headers.
- **DON'T** use brand colours for "OFF" or "Inactive" badges.
- **DON'T** apply less than 60% opacity to text.
- **DON'T** ship a native `<select>` or `<input type="date">` in a Design System form.
- **DON'T** colour a field with a wash unless the form opts in through `validationWash`.
- **DON'T** use `<Sheet>` for anything except mobile navigation, and don't build ad-hoc list tables.
- **DON'T** add decorative icons to labelled buttons (§9).
