# EPIC-DES-001: EpicScrum Suite Design System & Google Stitch Workflow

**Status:** `ready`  
**Owner:** Suite Design / Architect  
**Master Constitution:** [DESIGN.md](./DESIGN.md)

---

## Goal

Use **Google Stitch** (`stitch.withgoogle.com`) as the visual prototyping and layout sign-off workspace for all EpicScrum suite apps (`Invoice-Manager`, `ContactManager`, `HomeInvestor`, `Home-Investor-Auth-Gatekeeper`), seeded from `Invoice-Manager`'s Design Constitution so every new screen and app aligns visually without introducing raw copy-paste code drift.

---

## Non-Negotiable Source-of-Truth Rule

- **Code & Tokens (`EpicScrum/design-system/DESIGN.md`, `@epicscrum/ui`, `@epicscrum/wizard-kit`, `@epicscrum/email-kit`) are the single source of truth.**
- Google Stitch is used for **visual exploration, layout approval, and reference exports**—never paste raw Stitch-generated HTML/JSX directly into production pages.

---

## Subtasks

1. **Seed the Google Stitch Master Project (`Invoice-Manager` Baseline):**
   - Import [DESIGN.md](./DESIGN.md) into the `EpicScrum` Stitch project.
   - Upload 5–6 canonical `Invoice-Manager` screenshots (Dashboard, `DataTableEngine` ledger, `UnifiedWizardConductor` step, centred `<Dialog>` modal, read-only `<Sheet>` drawer, `850px` A4 preview canvas).
2. **Screen Design Gate (New Sections & New Apps):**
   - Before implementing any new `ContactManager` / `HomeInvestor` screen or new `Invoice-Manager` section:
     1. Generate and approve the layout in Stitch against the Master Design System.
     2. Save the approved screenshot/spec under `docs/design/` in the target app repo.
     3. Map each UI region to `@epicscrum/ui`, `@epicscrum/wizard-kit`, and `DESIGN.md` tokens (`Manrope`, `JetBrains Mono`, No-Wash inputs, `32px/24px/12px` radii).
3. **Automated Visual & Lint Verification:**
   - Verify every implemented screen with `@epicscrum/codesentry` (`designSystem` rules) and Playwright desktop/tablet/mobile/dark-mode/brand-sync snapshots.
