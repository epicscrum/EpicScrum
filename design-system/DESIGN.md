---
name: EpicScrum Suite Design System
version: 1.9.0
status: ACTIVE
last_updated: 2026-12-07
extracted_from: Invoice-Manager/docs/explanation/design.md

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

  shapes:
    radius-outer: "32px" # Top-level Cards/Headers
    radius-container: "24px" # Inner Sections/Wells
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

## IoC Architecture & Interaction Law

- **Directory / Ledger Pages:** MUST use `<DataTableEngine />`.
- **Dedicated Entity Create / Edit Flows:** MUST use `<UnifiedWizardConductor />` (`@epicscrum/wizard-kit`).
- **In-Context Overlays vs Inspection:** Quick edits/confirmations MUST use centred `<Dialog>` modals; slide-over `<Sheet>` drawers are strictly reserved for read-only inspection and drill-down views.

## Elevation & Document A4 Canvas

- **Radius Hierarchy:** Sovereign (`32px`), Institutional (`24px`), Atomic (`12px`).
- **Blueprint Mode:** Staging previews use `slate-50` (Light) or `slate-950` (Dark) with `backdrop-blur-2xl`, isolating an `850px` fixed-width A4 document canvas with a soft `0.15` alpha shadow.

## Transactional Email Architecture (`@epicscrum/email-kit`)

- **Brand Sync + YIQ Guard:** Header bar and CTA buttons mirror the organisation's `accent_color` (`#875985` default) with automatic YIQ luminance text contrast (`#ffffff` vs `#030711`).
- **Light/Dark Mode Defense:** Declares `color-scheme: light dark` meta tags and CSS media queries.
