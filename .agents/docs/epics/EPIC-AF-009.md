---
id: EPIC-AF-009
title: "Align @epicscrum/agent-framework (CODEOWNERS, CHANGELOG, README & Catalog Boundary)"
priority: P1
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-af-009-align-baseline
base_branch: main
depends_on: []
implementing_repo: epicscrum/agent-framework
mode: dual-simple
task_ids: [af-009-baseline-files, af-009-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/agent-framework/pull/7"
completed_task_ids: [af-009-baseline-files, af-009-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align @epicscrum/agent-framework (CODEOWNERS, CHANGELOG, README & Catalog Boundary)

> **Deep-spec status:** Reviewed against `epicscrum/agent-framework` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/agent-framework` before compiling).

## Review Findings

- Current version: `2.0.1`; exports: `., ./schemas, ./validator, ./managed-block, ./tasks, ./claims, ./validate`; already has `.gitattributes`, `ci.yml`, `publish.yml` (with `smoke`, `notify`, `--provenance`), `scripts/smoke.mjs`, and dual ESM/CJS `tsconfig`. - Missing: `CODEOWNERS`, `CHANGELOG.md`, `exports["./package.json"]`, `publishConfig.provenance: true`, and `license` is `UNLICENSED` (vs. `MIT` in `epic-creator`). - `README.md` is comprehensive (214 lines) but should be checked for human + AI readability, updated known-advisory section (zod 3 -> 4 status), and an explicit link to `EpicScrum`'s `docs/package-selection-guide.md` rather than hardcoding org packages in core.

## Objective & User Stories

Align `@epicscrum/agent-framework` with the shared package maintenance baseline, refine `README.md` for human and AI developers, and document the agreed catalog boundary (`EpicScrum` owns the catalog; `agent-framework` stays decoupled).

## Blast Radius

`epicscrum/agent-framework`: `CODEOWNERS`, `CHANGELOG.md`, `package.json`, `README.md`.

## Atomic Subtasks

### Batch 1 — `af-009-baseline-files`
- [ ] Add `CODEOWNERS` and `CHANGELOG.md` (seeding `v2.0.0` and `v2.0.1` entries).
- [ ] Add `exports["./package.json"]` and `publishConfig.provenance: true` in `package.json` (confirm `license` field for public npm).

```json epic-creator:task
{
  "task_id": "af-009-baseline-files",
  "mode": "dual-simple",
  "allowed_files": [
    "CODEOWNERS",
    "CHANGELOG.md",
    "package.json"
  ],
  "forbidden_touches": [
    "src/**",
    "tests/**",
    ".github/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-af-baseline",
      "description": "CODEOWNERS and CHANGELOG.md exist, and package.json includes ./package.json export and publishConfig.provenance.",
      "check_id": "test",
      "target_file": "package.json"
    }
  ]
}
```

### Batch 2 — `af-009-readme-review`
- [ ] Review `README.md` (214 lines) for human + AI-developer clarity, verify zod advisory note matches `package.json`, and add link to `EpicScrum`'s `docs/package-selection-guide.md` noting core stays decoupled from org package catalogs.

```json epic-creator:task
{
  "task_id": "af-009-readme-review",
  "mode": "solo",
  "allowed_files": [
    "README.md"
  ],
  "forbidden_touches": [
    "src/**",
    "tests/**",
    ".github/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-af-readme",
      "description": "README.md documents the EpicScrum hub catalog boundary and matches current v2.0.1 exports and CLI.",
      "check_id": "codesentry"
    }
  ]
}
```

## Closeout Loops: Lessons + Docs

- Docs: `README.md` and `CHANGELOG.md`.
- Lessons: Record any reusable alignment/packaging lesson in `.agents/lessons/` (or provide `lessons_none_reason` >= 20 chars).

## Binary Validation Gates

- [ ] `CODEOWNERS` and `CHANGELOG.md` exist.
- [ ] `README.md` reflects `v2.0.1` exports and links to `EpicScrum` catalog guide without coupling core.
- [ ] Existing tests, typecheck, build, and `smoke` pass.
