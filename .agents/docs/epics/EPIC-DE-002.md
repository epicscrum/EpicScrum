---
id: EPIC-DE-002
title: "Align @epicscrum/document-engine Build, Maintenance & README"
priority: P2
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-de-002-align-baseline
base_branch: main
depends_on: []
implementing_repo: epicscrum/document-engine
mode: dual-simple
task_ids: [epic-de-002-baseline-files, epic-de-002-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/document-engine/pull/1"
completed_task_ids: [epic-de-002-baseline-files, epic-de-002-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align @epicscrum/document-engine Build, Maintenance & README

> **Deep-spec status:** Reviewed against `epicscrum/document-engine` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/document-engine` before compiling).

## Review Findings

- Current version: `1.0.1`; exports: `., ./pdf`.
- Missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`.
- `package.json` has `license: "UNLICENSED"`, no `publishConfig.provenance: true`, and no `"./package.json": "./package.json"` export (verify desired public license during PR).
- `README.md`: **3-line stub only** — needs full human + AI-developer README covering PDF filename builders, browser print helper, `./pdf` (`@react-pdf/renderer`) header identity, and peer deps.
- Self-contained boundary: do **not** commit app-installed `agent-framework.config.json` or `epic-creator.config.json`.

## Objective & User Stories

Align `@epicscrum/document-engine` (`epicscrum/document-engine`) to the consistent build, maintenance, and documentation baseline derived from `epic-creator` and `agent-framework`, keeping the package self-contained.

## Blast Radius

`epicscrum/document-engine`: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`, `package.json`, `README.md`.

## Atomic Subtasks

### Batch 1 — `epic-de-002-baseline-files`
- [ ] Add missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`.
- [ ] Align `package.json` (add `exports["./package.json"]`, `publishConfig.provenance: true`, confirm `license` field for public npm, keep `peerDependencies` as semver ranges).

```json epic-creator:task
{
  "task_id": "epic-de-002-baseline-files",
  "mode": "dual-simple",
  "allowed_files": [
    "CODEOWNERS",
    "package.json",
    ".gitattributes",
    "CHANGELOG.md"
  ],
  "forbidden_touches": [
    "src/**",
    "tests/**",
    "agent-framework.config.json",
    "epic-creator.config.json"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-baseline-files",
      "description": "Missing baseline files (CODEOWNERS, .gitattributes (* text=auto eol=lf), CHANGELOG.md) exist with LF line endings and valid package.json exports/provenance.",
      "check_id": "test",
      "target_file": "package.json"
    }
  ]
}
```

### Batch 2 — `epic-de-002-readme-review`
- [ ] Rewrite/refine `README.md` for **both human and AI developers**: what the package does, when to use (and not use) it, preferred install command (exact pin for apps / semver range for peer deps), subpath exports & API summary, runtime/env constraints, and verification commands (`build`, `typecheck`, `test`, `smoke`).

```json epic-creator:task
{
  "task_id": "epic-de-002-readme-review",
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
      "id": "ac-readme-human-ai",
      "description": "README.md clearly explains purpose, install method, exports, API usage, constraints, and non-goals for human and AI developers with zero private app names.",
      "check_id": "codesentry"
    }
  ]
}
```

## Closeout Loops: Lessons + Docs

- Docs: `README.md` and `CHANGELOG.md`.
- Lessons: Record any reusable alignment/packaging lesson in `.agents/lessons/` (or provide `lessons_none_reason` >= 20 chars).

## Binary Validation Gates

- [ ] `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md` exist and LF line endings are enforced.
- [ ] `README.md` passes human + AI-developer clarity and public-repo hygiene review.
- [ ] `npm run typecheck`, `npm test`, `npm run build`, and `npm run smoke` pass.
