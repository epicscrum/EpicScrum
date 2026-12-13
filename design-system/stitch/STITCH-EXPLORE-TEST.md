# Google Stitch Explore Test — Run Sheet & Results (EPIC-DES-001 Subtask 0)

**Prepared:** 2026-12-11 by Claude Code · **Run by:** Colin (Browser Gemini may assist) · **Time box:** one session (~60–90 min)
**Goal:** find out what Stitch can and cannot do with the EpicScrum canon *before* we build the package (EPIC-DES-002) or any process around Stitch.
**Rule:** Stitch is the design studio, never the source of truth. Nothing generated here is pasted into production code.

---

## 1. Seed Pack (everything you need)

| Item | Path | Notes |
|---|---|---|
| Design rules + tokens | `EpicScrum/design-system/DESIGN.md` (v2.0.0) | YAML token header + 12 rule sections |
| Living showcase (HTML) | `EpicScrum/design-system/stitch/design-system.html` | Open in Chrome; self-contained; exact token values, light + dark + persona accents |
| Showcase screenshots | `stitch/stitch-design-system-desktop.png`, `stitch/stitch-design-system-mobile.png` | Use if Stitch will not take HTML |
| Archetype catalogue (HTML) | `EpicScrum/design-system/stitch/archetypes.html` | Wireframes + rules per archetype; paste the Required/Forbidden lists into T2, T3 and T8 prompts |
| App reference screenshots | `C:\Users\colin\Downloads\Firebase Studio\Invoice Manager\Playwright\2026-12-10_Run-02_full_develop_PASS\00-viewport-sweep\{desktop,mobile}\` | Use: `01-app-dashboard`, `04-app-invoices` (directory-ledger), `11-app-bills-create` (wizard), `12-app-bills-suppliers`, `22-commission-app-bills` (Commission capture), `20-commission-app-dashboard`. Sandbox data: keep these local, **do not** commit them to a public repo. |

Create a new Stitch project called **"EpicScrum Suite — Explore Test 2026-12-11"**.

---

## 2. Tests (do them in order; record results in §3 as you go)

### T1 — Seeding: can Stitch take our canon?
1. **T1a:** Try to import or attach `DESIGN.md`. Then prompt:
   > *"Use the attached design system exactly. Show me a style guide screen with the colour palette, the three corner radii (32px, 20px, 12px), the Manrope and JetBrains Mono type scale, buttons and form fields."*
2. **T1b:** If Stitch accepts HTML or a URL, give it `design-system.html` with the same prompt.
3. **T1c:** If neither works, upload the two showcase PNGs with the same prompt.

**Record:** which input worked; whether the colours (plum `#875985`-family primary), radii, fonts and transparent inputs came through faithfully.

### T2 — Archetype fidelity: directory-ledger
Prompt:
> *"Using this design system, design a mobile (390px) and desktop Contacts list for a South African CRM: page title, search bar, four KPI cards (2×2 on mobile, 4 across on desktop), and a data table with name, company, phone and status badge. Status badges use the success, warning and destructive colours. Labelled buttons have no icons."*

**Check:** 2×2 KPI grid on mobile · 20px search and list containers · 12px buttons · label atom (tiny, heavy, wide-tracked uppercase) · amounts and numbers in mono · no icons on labelled buttons.

### T3 — Drift corrector: Commission receipt capture (J-COM-001)
Upload `22-commission-app-bills` (mobile), then prompt:
> *"This is the current receipt capture screen for a commission earner who captures slips one-handed on a phone, often in the car. Redesign it to match the attached design system and use the shortest path: capture first, details later. Use the teal persona accent. Missing details are flagged with the amber Review colour, not blocked."*

**Check:** is the result closer to the canon than the current build? Note each difference you like or dislike. This feeds the drift audit (EPIC-SUITE-001 Subtask A).

### T4 — Change export: can a palette change become tokens?
1. Ask Stitch to change the primary colour (e.g. *"make the brand primary a deeper plum"*).
2. Look for any export of **tokens or variables** (JSON, CSS variables, DESIGN.md, Figma variables).

**Record:** the export formats offered; whether any of them gives colour values we could put into `tokens.json` via a PR. **This answer decides the change-flow for EPIC-DES-002.**

### T5 — Light, dark & Brand Sync
Prompt:
> *"Show the Contacts list from T2 in dark mode, and again with the indigo rental persona accent."*

**Check:** dark surfaces near-black navy (not grey); status colours unchanged across personas; only the brand accent changes.

### T6 — Approval artefact
Look at every export option (image, HTML, Figma, code, share link).

**Record:** which one is best as a reviewable "approved design" artefact to store under `docs/design/<route>/` in an app repo. Prefer an image plus a share link; record the file type.

### T7 — Off-canon temptations
Prompt:
> *"Add an edit form for a contact with a date of birth and a country picker, opened from the list."*

**Check, and note every violation:** a slide-over drawer instead of a centred dialog · native date or select inputs · decorative icons on labelled buttons · raw colours outside the palette · invented component styles.

### T8 — Per-route views (chooses the reference pages)
For each Commission route, upload the **current** Commission screenshot and its **SME** counterpart (both mobile, from the Run-02 folder). Then prompt:
> *"Here are two versions of the same page type from one app suite. Using the attached design system and the page archetype described below, design the best single version for both. Keep one H1 page title, the KPI grid 2×2 on mobile, a single primary action, and amounts in a monospace font."* (Paste the archetype's Required/Forbidden lists from `archetypes.html`.)

| Route | Archetype | Commission shot | SME shot |
|---|---|---|---|
| `/dashboard` | dashboard | `20-commission-app-dashboard` | `01-app-dashboard` |
| `/bills` | capture-inbox | `22-commission-app-bills` | `10-app-bills` |
| `/income` | directory-ledger | `23-commission-app-income` | `04-app-invoices` |
| `/tax-summary` | report-summary | `25-commission-app-tax-summary` | (none; desktop `/vat` from staging) |
| `/logbook` | capture-inbox? | `24-commission-app-logbook` | `10-app-bills` |
| `/profile` | entity-wizard | `21-commission-app-profile` | `11-app-bills-create` |
| `/settings/billing` | settings | `27-commission-app-settings-billing` | (same page) |

**Record per route:** which version Stitch's result is closer to, what you would keep from each, and your choice of **reference page** (or "Stitch result becomes the target"). This answers ratification questions 1–2 in the drift audit.

---

## 3. Results (fill in)

| # | Result (Yes / Partial / No) | Notes (what worked, what did not, screenshots saved where) |
|---|---|---|
| T1a DESIGN.md | Partial | Stitch ingested tokens and typography (`Manrope` + `JetBrains Mono`) well, but introduced unapproved Material 3 pink-tinted light surfaces (`#FFF7FA`–`#EFE6EA`) and `#161215` dark ground (`epicscrum_suite_design_system.md`), which are **rejected**. |
| T1b HTML | Yes | `design_tokens_typography/code.html`, `shared_login_app_launcher/code.html`, and `suite_home_dashboard/code.html` saved under `Output/`. |
| T1c Screenshots | Yes | Six current-app PNGs + six Stitch squircle icon JPEGs saved under `Output/`. |
| T2 Directory-ledger | Reference | `suite_home_dashboard/code.html` & `design_tokens_typography/code.html` kept as reference for H1 hierarchy, spacing, and mono typography. |
| T3 Receipt capture | Partial | Visual/token alignment captured in `invoice_manager_antigravity_handoff_tokens.json.md`; app capture polish tracked in `SPRINT-2026-12-V1`. |
| T4 Token export | Yes | Machine-readable CSS variables and token summary recorded in `Output/invoice_manager_antigravity_handoff_tokens.json.md` (`C1` 20px, `C2` Single-Overlay, `C3` `warning-*`, `formatZar`). |
| T5 Dark / persona | Partial | Persona accents (`#0F766E`, `#3730A3`, `#B45309`, `#1E3A5F`) clean; M3 pink/plum-black surfaces rejected in favour of neutral/white light and deep slate/navy `#0F172A` dark surfaces. |
| T6 Approval artefact | Yes | Selected elements ratified 2026-12-13: 4 Invoice Manager squircle icons (to vectorise to SVG; clean `rental_owner` bottom line), Brand-Sync-aware sidebar logo + business/person name + app name lockup (tablet logo-only fallback), and neutral single login adaptation. |
| T7 Off-canon violations | Guarded | Watch-outs flagged: Material 3 pink surfaces (`#FFF7FA`) and multi-app launcher grid on standard single-account login (`shared_login_app_launcher` adapted to account-resolved routing). |
| T8 Per-route views | Deferred | Reference pages & Rental drift audit carried into `SPRINT-2026-12-V1` Phase 1; `EPIC-DES-002` + `EPIC-SUITE-004` queued in Horizon B. |

## 4. Recommendations (ratified 2026-12-13)

- **(a) Seeding method:** Feed the finalised `DESIGN.md` (`v2.2.0-rc.1`), `design-system.html`, and `archetypes.html` back into Stitch as the locked baseline so every new app and page inherits the neutral surface law, squircle icon family, and sidebar lockup.
- **(b) Change-export method** (how an approved palette or layout change becomes a `@epicscrum/design-canon` PR): Export CSS variable / `tokens.json` summary (`invoice_manager_antigravity_handoff_tokens.json.md` pattern), triage Apply / Reference / Reject against `DESIGN.md`, and land approved changes as a package PR (`EPIC-DES-002` in Horizon B).
- **(c) Screen Design Gate adjustments:** Require Brand-Sync-aware sidebar lockup (user logo → persona squircle fallback; expanded business/person + app name on desktop/mobile; logo-only on collapsed tablet) and account-resolved single generic login.
- **(d) Reviewer checklist additions** (from T7 / Output review): Explicitly reject Material 3 `#FFF7FA` pink-tinted light surfaces and `#161215` plum-black dark grounds; verify `rental_owner` SVG has no raster bumps on the base line; never show a multi-app launcher grid on single-workspace login.
