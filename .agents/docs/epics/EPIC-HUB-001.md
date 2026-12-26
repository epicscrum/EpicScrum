---
id: EPIC-HUB-001
title: "Package Selection Guide, Application Archetypes & Ecosystem Catalog"
priority: P1
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-hub-001-package-selection-guide
base_branch: main
depends_on: []
implementing_repo: epicscrum/EpicScrum
mode: dual-simple
task_ids: [hub-001-catalog-and-guide, hub-001-sync-exact-pin-mode]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/EpicScrum/pull/4"
completed_task_ids: [hub-001-catalog-and-guide, hub-001-sync-exact-pin-mode]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Package Selection Guide, Application Archetypes & Ecosystem Catalog

> **Deep-spec status:** Reviewed against `epicscrum/EpicScrum` (`main`). Ready for sprint scheduling and `epic-creator backlog compile`.

## Review Findings

- `docs/` directory does not exist yet in `EpicScrum` (will be created for `docs/package-selection-guide.md` and optional `docs/ecosystem-catalog.json`).
- `templates/scripts/sync-ecosystem-packages.mjs` currently **hardcodes caret ranges** (``manifest[section][name] = `^${latest}` `` on line 98) and looks for contract tests in `src/tests/unit`, `tests/unit`, and `tests`. It must be updated to support **exact pins** (default or `--exact` flag) to match the agreed app dependency policy.
- `README.md` lists 13 published packages in its table, but does **not** yet list `@epicscrum/scan-bridge` (scaffolded, unpublished) or link to a package-selection guide.
- Architectural boundary agreed: **`EpicScrum` owns the authoritative catalog**. `@epicscrum/agent-framework` stays decoupled from hardcoded org package lists and may point to the hub guide/catalog only.

## Objective & User Stories

Provide a single, public-hygiene-safe source of truth inside `EpicScrum` so both human and AI developers can answer: *which `@epicscrum/*` packages belong in my repo, how should I install and pin them, and how do I keep them updated safely?*

- **US-1 (App Developer / AI Agent):** As a developer starting or auditing a repo, I want an **application archetype matrix** in `docs/package-selection-guide.md` mapped to required and optional `@epicscrum/*` packages, so I install only what the repo needs.
- **US-2 (Maintainer / AI Agent):** As a maintainer, I want a clear **installation & version-range policy** (exact pins in consumer apps paired with `ecosystem:sync` PRs; semver ranges in package `peerDependencies`), so installs stay deterministic without peer conflicts.
- **US-3 (Hub / Governance):** As the `EpicScrum` hub owner, I want a **machine-readable `docs/ecosystem-catalog.json`** (name, repo, visibility, tier, status, subpath exports, archetypes, recommended install section), so `EpicScrum` can suggest packages and updates without coupling `@epicscrum/agent-framework` core.

## Blast Radius

- `docs/package-selection-guide.md` (new)
- `docs/ecosystem-catalog.json` (new)
- `README.md` (link to guide + add `scan-bridge` status row)
- `templates/scripts/sync-ecosystem-packages.mjs` (add exact-pin mode / preserve exact vs. caret policy)

## Atomic Subtasks

### Batch 1 — `hub-001-catalog-and-guide`
- [ ] Create `docs/ecosystem-catalog.json` covering all 16 sibling repos (14 published + `scan-bridge` scaffolded + `OmniVision-AI` private hybrid), with zero private app names or local paths.
- [ ] Create `docs/package-selection-guide.md` with:
  - Application archetype matrix (e.g., *Universal Base*, *Multi-Tenant SaaS Web App*, *Mobile/Field Capture PWA*, *CRM / Directory App*, *Shared npm Package*, *Private Hybrid App + Service Repo*).
  - Preferred install commands (`npm install --save-exact` for consumer apps; `peerDependencies` semver ranges for packages).
  - Exact vs. caret policy rationale and `.npmrc` (`save-exact=true`) recommendation.
  - `ecosystem:sync` + `reusable-ecosystem-sync-pr.yml` Release-to-PR workflow.
  - Hub catalog boundary note explaining why `agent-framework` does not hardcode org packages.
- [ ] Update `README.md` to link `docs/package-selection-guide.md` and `docs/ecosystem-catalog.json`, and add `@epicscrum/scan-bridge` (status: scaffolded / unpublished).

```json epic-creator:task
{
  "task_id": "hub-001-catalog-and-guide",
  "mode": "dual-simple",
  "allowed_files": [
    "docs/package-selection-guide.md",
    "docs/ecosystem-catalog.json",
    "README.md"
  ],
  "forbidden_touches": [
    ".github/**",
    "agent-framework.config.json",
    "epic-creator.config.json",
    "local-app-configs/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-guide-created",
      "description": "docs/package-selection-guide.md covers application archetypes, exact-pin vs caret policy, preferred install method, and hub catalog boundary.",
      "check_id": "codesentry"
    },
    {
      "id": "ac-catalog-created",
      "description": "docs/ecosystem-catalog.json lists all @epicscrum/* packages including scan-bridge and OmniVision-AI visibility metadata with no private app names or local paths.",
      "check_id": "codesentry"
    },
    {
      "id": "ac-readme-linked",
      "description": "README.md links to docs/package-selection-guide.md and includes scan-bridge status.",
      "check_id": "codesentry"
    }
  ]
}
```

### Batch 2 — `hub-001-sync-exact-pin-mode`
- [ ] Update `templates/scripts/sync-ecosystem-packages.mjs` so apps using exact pins (`1.2.3`) are bumped to exact pins (`${latest}`) rather than rewritten to `^${latest}`, while preserving `^` for existing caret ranges (plus an explicit `--exact` flag for converting/enforcing exact pins).
- [ ] Update header JSDoc comment in `templates/scripts/sync-ecosystem-packages.mjs` to document the new exact-pin behavior and `--exact` flag.

```json epic-creator:task
{
  "task_id": "hub-001-sync-exact-pin-mode",
  "mode": "solo",
  "allowed_files": [
    "templates/scripts/sync-ecosystem-packages.mjs"
  ],
  "forbidden_touches": [
    ".github/**",
    "agent-framework.config.json",
    "epic-creator.config.json"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-exact-pin-default",
      "description": "sync-ecosystem-packages.mjs preserves exact pins (e.g. 1.2.3 -> 1.2.4) instead of forcing caret ranges, and supports --exact flag.",
      "check_id": "codesentry"
    }
  ]
}
```

## Closeout Loops: Lessons + Docs

- Docs: `docs/package-selection-guide.md`, `docs/ecosystem-catalog.json`, `README.md`.
- Lessons: Record lesson if any sync/version-pinning edge case is found during implementation (otherwise provide `lessons_none_reason` >= 20 chars).

## Binary Validation Gates

- [ ] `docs/package-selection-guide.md` and `docs/ecosystem-catalog.json` exist and are linked from `README.md`.
- [ ] `templates/scripts/sync-ecosystem-packages.mjs --dry-run` works cleanly and respects exact pins vs. caret ranges.
- [ ] Public-repo hygiene check passes (zero private app names, local machine paths, or secrets).
- [ ] `epic-creator backlog check --ci` passes.
