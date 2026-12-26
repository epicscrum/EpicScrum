---
id: EPIC-HUB-002
title: "Align templates/new-module & Hub Baseline to epic-creator / agent-framework Method"
priority: P1
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-hub-002-new-module-template
base_branch: main
depends_on: [EPIC-HUB-001]
implementing_repo: epicscrum/EpicScrum
mode: dual-simple
task_ids: [hub-002-template-baseline, hub-002-notify-workflow-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/EpicScrum/pull/8"
completed_task_ids: [hub-002-template-baseline, hub-002-notify-workflow-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align `templates/new-module` & Hub Baseline to `epic-creator` / `agent-framework` Method

> **Deep-spec status:** Reviewed against `epicscrum/EpicScrum` (`main`) and `epicscrum/epic-creator` (`package.json`). Ready for sprint scheduling and `epic-creator backlog compile`.

## Review Findings

- **`templates/new-module/package.json` vs. `publish.yml` mismatch:** `publish.yml` calls `npm run smoke`, but `package.json` has **no `smoke` script** and `scripts/smoke.mjs` does **not** exist.
- **Missing baseline files in `templates/new-module/`:** `.gitattributes` (`* text=auto eol=lf`), `.github/workflows/ci.yml`, `CODEOWNERS`, `CHANGELOG.md`, `README.md`, `scripts/smoke.mjs`, `tsconfig.json`, `tsconfig.esm.json`, `tsconfig.cjs.json`.
- **`templates/new-module/package.json` drift vs. `epic-creator`:** missing `"./package.json": "./package.json"` export, missing `"provenance": true` in `publishConfig`, `vitest` on `^3.0.0` (vs. `^4.1.12`), and `"license": "UNLICENSED"` (should be explicit `REPLACE_ME` or `MIT`).
- **Self-contained boundary:** Do **not** bake `agent-framework.config.json` or `epic-creator.config.json` into `templates/new-module/`; those are installed by their respective CLIs when applied.
- **Hygiene note in `.github/workflows/reusable-notify-consumers.yml`:** line 15 hardcodes `consumer_repos` default list (`Invoice-Manager`, `BillSplitter`, `ContactManager`, `HomeInvestor`). Should be reviewed for whether callers or a repo/org variable should supply it instead.

## Objective & User Stories

Align `templates/new-module/` and hub reusable release workflows to the `epic-creator` / `agent-framework` build & maintenance baseline so every new `@epicscrum/*` package starts consistent, publishable on day one, and self-contained.

- **US-1 (Package Author):** As a developer scaffolding a new `@epicscrum/*` package, I want `templates/new-module/` to include working `build`, `typecheck`, `test`, `smoke`, `ci.yml`, and OIDC `publish.yml` out of the box, so first release works without hand-fixing missing files.
- **US-2 (Human / AI Developer):** As a human or AI developer opening a new package repo, I want a standard `README.md` template covering purpose, install method, exports, constraints, and AI-agent notes, so usage is immediately clear.
- **US-3 (Hub Maintainer):** As the hub owner, I want `reusable-notify-consumers.yml` free of hardcoded consumer defaults and aligned with `EPIC-AF-004` dispatch wiring.

## Blast Radius

- `templates/new-module/**`
- `.github/workflows/reusable-notify-consumers.yml`
- `README.md` (if template instructions need updating)

## Atomic Subtasks

### Batch 1 — `hub-002-template-baseline`
- [ ] Update `templates/new-module/package.json` (`smoke` script, `./package.json` export, `publishConfig.provenance: true`, updated `vitest`, explicit `license` placeholder).
- [ ] Add `templates/new-module/.gitattributes` (`* text=auto eol=lf`), `CODEOWNERS`, `CHANGELOG.md`, `scripts/smoke.mjs`, `tsconfig.json`, `tsconfig.esm.json`, `tsconfig.cjs.json`, `.github/workflows/ci.yml`.
- [ ] Add `templates/new-module/README.md` tailored for both human and AI developers (do not include `agent-framework.config.json` or `epic-creator.config.json`).

```json epic-creator:task
{
  "task_id": "hub-002-template-baseline",
  "mode": "dual-simple",
  "allowed_files": [
    "templates/new-module/**"
  ],
  "forbidden_touches": [
    ".github/**",
    "agent-framework.config.json",
    "epic-creator.config.json",
    "local-app-configs/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-template-complete",
      "description": "templates/new-module includes .gitattributes, CODEOWNERS, CHANGELOG.md, README.md, scripts/smoke.mjs, dual tsconfig files, ci.yml, and matching package.json smoke script.",
      "check_id": "codesentry"
    },
    {
      "id": "ac-template-self-contained",
      "description": "templates/new-module does not bake in agent-framework.config.json or epic-creator.config.json.",
      "check_id": "codesentry"
    }
  ]
}
```

### Batch 2 — `hub-002-notify-workflow-review`
- [ ] Remove or parameterize hardcoded private/app `consumer_repos` default in `.github/workflows/reusable-notify-consumers.yml` (pass explicitly from caller or org/repo variable).
- [ ] Document remaining `ECOSYSTEM_DISPATCH_TOKEN` secret setup cleanly for `EPIC-AF-004` consumers.

```json epic-creator:task
{
  "task_id": "hub-002-notify-workflow-review",
  "mode": "solo",
  "allowed_files": [
    ".github/workflows/reusable-notify-consumers.yml"
  ],
  "forbidden_touches": [
    "agent-framework.config.json",
    "epic-creator.config.json"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-notify-no-hardcoded-consumers",
      "description": "reusable-notify-consumers.yml requires or sources consumer_repos without hardcoding app names in the public hub workflow.",
      "check_id": "codesentry"
    }
  ]
}
```

## Closeout Loops: Lessons + Docs

- Docs: `templates/new-module/README.md` (and `templates/new-module/CHANGELOG.md`).
- Lessons: Record any template/smoke-check edge case discovered during implementation (or provide `lessons_none_reason` >= 20 chars).

## Binary Validation Gates

- [ ] `templates/new-module/` has every baseline file matching `epic-creator` (minus app-installed configs) and `publish.yml` matches `package.json` scripts.
- [ ] `reusable-notify-consumers.yml` no longer hardcodes consumer app names as defaults.
- [ ] `epic-creator backlog check --ci` passes.
