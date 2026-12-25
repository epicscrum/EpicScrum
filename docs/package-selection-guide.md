# Package Selection Guide

> Machine-readable companion: [`docs/ecosystem-catalog.json`](./ecosystem-catalog.json).
> This guide and the catalog are the **single source of truth** for which `@epicscrum/*` packages belong in a given repo, how to install them, and how to keep them updated safely.

## 1. Application Archetype Matrix

Pick the archetype(s) that match your repo, then install the **Required** packages first. **Optional** packages are added only when the feature they support is actually needed.

| Archetype | Required `@epicscrum/*` | Optional `@epicscrum/*` |
| :--- | :--- | :--- |
| **Universal Base** (every repo) | `agent-framework` | `epic-creator` (opt-in backlog), `codesentry`, `e2e-harness`, `testing` |
| **Multi-Tenant SaaS Web App** | `agent-framework`, `firebase-tenancy`, `sa-utils` | `address-input`, `document-engine`, `email-kit`, `wizard-kit`, `ui` |
| **Mobile / Field Capture PWA** | `agent-framework`, `offline-sync`, `document-capture` | `sa-utils`, `scan-bridge` (scaffolded — see §5) |
| **CRM / Directory App** | `agent-framework`, `address-input`, `document-engine` | `sa-utils`, `wizard-kit`, `email-kit`, `ui`, `document-capture` |
| **Shared npm Package** | `agent-framework` (dev-only), `testing` | `codesentry` |
| **Private Hybrid App + Service Repo** | `agent-framework` | App-side packages as needed; the private service module itself (e.g. `@epicscrum/omnivision-document-scanner`) is consumed **internally** and never published as part of this catalog's public guidance |

`agent-framework` is installed in **every** repo as the universal task-execution kernel; `epic-creator` is opt-in for repos that maintain their own Epic/Sprint/Backlog lifecycle (see `README.md` §"Epic, Sprint & Backlog Lifecycle").

## 2. Preferred Install Method

### Consumer apps (anything with a deployable `main`/`index` entry point)

Install with an **exact pin**, never a caret:

```bash
npm install --save-exact @epicscrum/<package>
```

Add an `.npmrc` at the repo root so every future install defaults to exact pins without relying on the flag:

```ini
save-exact=true
```

### Published `@epicscrum/*` packages (library authors)

Packages declare their **own** `@epicscrum/*` dependencies as `peerDependencies` with a semver range, not an exact pin:

```json
{
  "peerDependencies": {
    "@epicscrum/agent-framework": ">=2.0.1 <3"
  }
}
```

## 3. Exact-Pin vs. Caret Rationale

- **Apps pin exact versions** because an app's build is a deployable artifact: an unreviewed caret bump landing silently in CI (or on a contributor's machine) can change runtime behavior without a corresponding code review. Exact pins make every version bump a visible, reviewable diff.
- **Packages declare caret/range `peerDependencies`** because a library must stay compatible with whatever version range its *consumers* have already pinned — a package that hard-pins its own peer dependencies would force every consumer onto the same exact version, causing peer-conflict cascades across the ecosystem.
- **Both policies are reconciled by `ecosystem:sync`** (§4): it is the only mechanism allowed to bump an app's exact pins, and it does so through a reviewable, gated PR rather than an uncontrolled floating range.

## 4. `ecosystem:sync` + Release-to-PR Workflow

1. Copy `templates/scripts/sync-ecosystem-packages.mjs` into the consumer app's `scripts/` folder and add to `package.json`:
   ```json
   { "scripts": { "ecosystem:sync": "node scripts/sync-ecosystem-packages.mjs" } }
   ```
2. Add a consumer workflow that calls the reusable workflow:
   ```yaml
   uses: epicscrum/EpicScrum/.github/workflows/reusable-ecosystem-sync-pr.yml@main
   ```
   triggered on `repository_dispatch` (`types: [epicscrum-package-release]`) or on a schedule.
3. Every bump opens a PR and is gated on `*-contract.test.ts`, `tsc --noEmit`, and `vitest run` — if any gate fails, `package.json` is automatically restored to its prior state.
4. The sync script preserves each dependency's existing pin style (exact stays exact, caret stays caret) and supports an explicit `--exact` flag to convert or enforce exact pins where needed.

This keeps app dependency bumps deterministic and reviewable instead of silently floating.

## 5. Hub Catalog Boundary

**`EpicScrum` owns the authoritative catalog.** `docs/ecosystem-catalog.json` in this repo is the only place that enumerates every `@epicscrum/*` package, its visibility, tier, status, and recommended archetypes.

`@epicscrum/agent-framework` and the other published packages **stay decoupled** from this list — they do not hardcode org package names internally. Any tooling that wants to suggest or discover `@epicscrum/*` packages should read `docs/ecosystem-catalog.json` from this hub repo rather than embedding its own copy. This keeps the kernel (`agent-framework`) reusable outside the `epicscrum` org, while `EpicScrum` remains the single place that tracks the full ecosystem — including packages that are still scaffolded/unpublished (e.g. `@epicscrum/scan-bridge`) or private (e.g. the `@epicscrum/omnivision-document-scanner` service module inside the private `OmniVision-AI` hybrid repo).
