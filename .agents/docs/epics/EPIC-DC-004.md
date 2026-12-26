---
id: EPIC-DC-004
title: "Align @epicscrum/document-capture Build, Maintenance & README"
priority: P2
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-dc-004-align-baseline
base_branch: main
depends_on: []
implementing_repo: epicscrum/document-capture
mode: dual-simple
task_ids: [epic-dc-004-baseline-files, epic-dc-004-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/document-capture/pull/1"
completed_task_ids: [epic-dc-004-baseline-files, epic-dc-004-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align @epicscrum/document-capture Build, Maintenance & README

> **Deep-spec status:** Reviewed against `epicscrum/document-capture` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/document-capture` before compiling).

## Review Findings

- Current version: `1.2.0`; exports: `.`.
- Missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`.
- `package.json` has `license: "UNLICENSED"`, no `publishConfig.provenance: true`, and no `"./package.json": "./package.json"` export (verify desired public license during PR).
- `README.md`: **15-line minimal README** (Install + Key Exports only) — expand with HEIC normalisation, SHA-256 fingerprinting, preflight hints, retry-backoff, and AI-agent constraints.
- Self-contained boundary: do **not** commit app-installed `agent-framework.config.json` or `epic-creator.config.json`.
- Missing `"type": "module"` in `package.json` and missing root `tsconfig.json` (has `tsconfig.cjs.json` and `tsconfig.esm.json` only).

## Objective & User Stories

Align `@epicscrum/document-capture` (`epicscrum/document-capture`) to the consistent build, maintenance, and documentation baseline derived from `epic-creator` and `agent-framework`, keeping the package self-contained.

## Blast Radius

`epicscrum/document-capture`: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`, `package.json`, `README.md`.

## Atomic Subtasks

### Batch 1 — `epic-dc-004-baseline-files`
- [ ] Add missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `CHANGELOG.md`.
- [ ] Align `package.json` (add `exports["./package.json"]`, `publishConfig.provenance: true`, confirm `license` field for public npm, keep `peerDependencies` as semver ranges).
- [ ] Verify whether root `tsconfig.json` and `"type": "module"` should be added without breaking current CJS/ESM consumers.

```json epic-creator:task
{
  "task_id": "epic-dc-004-baseline-files",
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

### Batch 2 — `epic-dc-004-readme-review`
- [ ] Rewrite/refine `README.md` for **both human and AI developers**: what the package does, when to use (and not use) it, preferred install command (exact pin for apps / semver range for peer deps), subpath exports & API summary, runtime/env constraints, and verification commands (`build`, `typecheck`, `test`, `smoke`).

```json epic-creator:task
{
  "task_id": "epic-dc-004-readme-review",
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
