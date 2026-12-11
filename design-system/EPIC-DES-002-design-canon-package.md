# EPIC-DES-002: `@epicscrum/design-canon` — Suite Design Source-of-Truth Package

**Status:** `draft` (2026-12-11) — v2.0.0 Binary Loop Edition, drafted by Claude Code for PO Colin
**Owner:** Suite Design / Architect (PO Colin)
**Related:**
- [`EPIC-DES-001`](./EPIC-DES-001-google-stitch-workflow.md) (Stitch studio; its Subtask 0 gates Subtask B here)
- Invoice-Manager `EPIC-SUITE-001` (archetypes; its Subtask A gates Subtask D here)
- Invoice-Manager `EPIC-SUITE-004` (adoption)
- Programme `REF-SUITE-001` component C9

---

## 1. Context & Objective

- **Problem:**
  - The design canon exists as two drifting Markdown copies (Invoice-Manager `design.md` and `design-system/DESIGN.md`).
  - The tokens live only in Invoice-Manager's `globals.css` (142 CSS variables, HSL triples) and `tailwind.config.ts` (Tailwind 3.4).
  - So a palette or rule change cannot be made once and inherited.
- **Goal:** publish **`@epicscrum/design-canon` v1.0.0**, the single source of truth that every suite app installs. A design change is then one PR plus one release, inherited through `ecosystem:sync`.
- **Priority:** P0 · **Phase:** 2 · **Target Execution Agent:** Claude Code (build + independent-session audit while AGem is token-constrained; see `REF-SUITE-001` §7)
- **Repo:** new `epicscrum/design-canon` (public, OIDC publish), scaffolded from `EpicScrum/templates/new-module` to match `@epicscrum/ui` and `wizard-kit` (`tsc` ESM + CJS, `scripts/postbuild.mjs`).
- **Non-goals:**
  - React components (`@epicscrum/ui` EPIC-UI-001, `@epicscrum/wizard-kit`)
  - app adoption (Invoice-Manager `EPIC-SUITE-004`, Contact-Manager `EPIC-CM-001`)
  - a Tailwind v4 `@theme` build (later minor release)

## 2. Package Contents (v1.0.0)

| Export | Source | Purpose |
|---|---|---|
| `DESIGN.md` | moved here from `EpicScrum/design-system/` (which keeps a pointer) | Human-readable law; Stitch seed |
| `tokens.json` (+ Zod schema, typed `tokens` export) | extracted from Invoice-Manager `globals.css` / `tailwind.config.ts` | Machine source for colours (light, dark, persona overrides), radii, fonts, shadows, canvas |
| `theme.css` (generated) | `tokens.json` | `:root`, `.dark` and `[data-landing-persona=…]` CSS variables; apps import it instead of hand-writing variables |
| `tailwind-preset` (generated, Tailwind v3) | `tokens.json` | `theme.extend` mapping (`brand.*`, `header.*`, `sidebar.*`, radii, fonts); apps use `presets: [canonPreset]` |
| `archetypes.json` (+ Zod schema) | ratified in `EPIC-SUITE-001` Subtask A | Page archetype contracts consumed by CodeSentry and the e2e-harness conformance pack |
| `icons.json` | Invoice-Manager `design.md` Rule 10 | Button-icon allowlist for CodeSentry |
| `CANON_VERSION` | `package.json` | Recorded in `DISPATCH.json` `canon_version` |
| `design-system.html` (generated) + `showcase` section data | `tokens.json` + `DESIGN.md` | **One source, two renderings:** the static showcase (Stitch seed, human review) and the section data that each app's Super Admin `/dev/design-system` page renders, so they mirror each other (`DESIGN.md` §8 superset of 13 sections). Replaces the hand-staged `stitch/design-system.html`. |
| `archetypes.html` (generated) | `archetypes.json` | Visual archetype catalogue; replaces the hand-staged draft `stitch/archetypes.html`. |

**Release law:** additive tokens, archetypes or icons → minor; changed or removed values → major. The changelog flags *"Stitch re-seed required"* whenever tokens change.

## 3. Subtasks

### SUBTASK-A: Canon reconciliation & ratification
- ✅ **Done 2026-12-11:** `DESIGN.md` v2.0.0. C1 → 20px (confirmed against the `/dev/design-system` Geometry Oracle); C2 → Single-Overlay Law suite-wide; C3 → new `warning-*` amber tokens, with the `drift` / "Review" wash mapped to them. The C3 token values are proposed and must pass WCAG AA contrast in Subtask C before release.
- Publish `DESIGN.md` v2.0.0 final. Record which Invoice-Manager `design.md` sections stay app-local (Invoice-Manager-specific examples and paths) and which are suite law.

### SUBTASK-B: Token extraction (gated by DES-001 T1/T4)
- Build `tokens.json` from Invoice-Manager `src/app/globals.css` and `tailwind.config.ts`. Classify each variable as **suite** (shipped) or **app-local** (stays in the app's CSS); persona overrides are suite.
- Adjust the token shape if the Stitch explore test shows a format Stitch can import or export (T1, T4).

### SUBTASK-C: Generators, preset & parity tests
- `scripts/generate.mjs` emits `dist/theme.css`, `dist/tailwind-preset.cjs` and `dist/tokens.d.ts`.
- **Parity test:** the generated variables equal Invoice-Manager's current suite variables for light, dark and every persona (fixture copied from Invoice-Manager `globals.css` at a pinned commit). This proves adoption causes zero visual change.
- The preset test resolves the preset in a minimal Tailwind v3 config and asserts the class-to-variable mappings.
- Generate `design-system.html` from `tokens.json`. A contrast test asserts WCAG AA (4.5:1 text) for every status foreground on its surface in light and dark, including the new `warning-*`.
- **Parity exception:** `warning-*` tokens are new, so the parity test treats them as additive (Invoice-Manager has no current value).

### SUBTASK-D: Archetypes & icons data (gated by SUITE-001 Subtask A ratification)
- `archetypes.json` and `icons.json` with Zod schemas and validation tests.
- Move Invoice-Manager `.blueprint/archetypes.json` here; Invoice-Manager keeps only `routes.json`.

### SUBTASK-E: Repo, CI & publish
- Create `epicscrum/design-canon` from the template, with CI (typecheck, test, build) and OIDC publish workflow; publish `v1.0.0`.
- Register the package in `ecosystem:sync`, the modules roadmap and `ARCH-ECOSYSTEM-001`.
- README: install, Tailwind preset usage, `theme.css` import, Stitch re-seed note, release law.

## 4. Binary Acceptance Criteria

- [ ] 1. `DESIGN.md` v2.0.0 has zero open conflicts, and Colin's ratification is recorded in its §11.
- [ ] 2. The `tokens.json` Zod validation passes; every suite variable in Invoice-Manager `globals.css` maps to exactly one token or is listed as app-local.
- [ ] 3. The parity test passes for light, dark and every persona override (zero value differences).
- [ ] 4. The preset test passes; `npm pack --dry-run` lists `DESIGN.md`, `tokens.json`, `theme.css`, `tailwind-preset.cjs`, `archetypes.json`, `icons.json` and types.
- [ ] 5. `archetypes.json` matches the SUITE-001 ratified catalogue; schema tests pass.
- [ ] 6. `@epicscrum/design-canon@1.0.0` is published and resolvable via `npm view`; `ecosystem:sync` lists it.
- [ ] 7. Zero raw hex outside `tokens.json` and generated outputs; `tsc --noEmit` and tests are green in CI.

## 5. Outward-Facing Steps Needing Colin's Go-Ahead at Build Time

- Creating the public GitHub repo `epicscrum/design-canon`.
- The first npm publish (`v1.0.0`).
