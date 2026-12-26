---
id: EPIC-CS-007
title: "Align @epicscrum/codesentry Build, Maintenance & README"
priority: P1
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-cs-007-align-baseline
base_branch: main
depends_on: []
implementing_repo: epicscrum/codesentry
mode: dual-simple
task_ids: [epic-cs-007-baseline-files, epic-cs-007-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/codesentry/pull/1"
completed_task_ids: [epic-cs-007-baseline-files, epic-cs-007-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align @epicscrum/codesentry Build, Maintenance & README

> **Deep-spec status:** Reviewed against `epicscrum/codesentry` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/codesentry` before compiling).

## Review Findings

- Current version: `3.2.0`; exports: `., ./rules, ./scanner, ./rule-utils, ./config, ./managed-block, ./package.json`.
- Missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`).
- `package.json` has `license: "UNLICENSED"`, no `publishConfig.provenance: true`, and no `"./package.json": "./package.json"` export (verify desired public license during PR).
- `README.md`: 270 lines — **stale references**: still describes legacy `.agent-relay/DISPATCH.json` (superseded by `@epicscrum/agent-framework` v2) and has app-specific copy linter note.
- Self-contained boundary: do **not** commit app-installed `agent-framework.config.json` or `epic-creator.config.json`.
- Plain ESM JS package (no TypeScript/`tsconfig`); `publish.yml` has **no `smoke` step**. Also has follow-up to replace `examples/invoice-manager-reference/` with a generic example.

## Objective & User Stories

Align `@epicscrum/codesentry` (`epicscrum/codesentry`) to the consistent build, maintenance, and documentation baseline derived from `epic-creator` and `agent-framework`, keeping the package self-contained.

## Blast Radius

`epicscrum/codesentry`: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`), `package.json`, `README.md`.

## Atomic Subtasks

### Batch 1 — `epic-cs-007-baseline-files`
- [ ] Add missing baseline files: `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`).
- [ ] Align `package.json` (add `exports["./package.json"]`, `publishConfig.provenance: true`, confirm `license` field for public npm, keep `peerDependencies` as semver ranges).
- [ ] Add lightweight `scripts/smoke.mjs` (verifying CLI `--help` and subpath ESM imports) and wire `npm run smoke` into `package.json` and `.github/workflows/publish.yml` (in a follow-up PR if needed).

```json epic-creator:task
{
  "task_id": "epic-cs-007-baseline-files",
  "mode": "dual-simple",
  "allowed_files": [
    "CODEOWNERS",
    "package.json",
    ".gitattributes"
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
      "description": "Missing baseline files (CODEOWNERS, .gitattributes (* text=auto eol=lf)) exist with LF line endings and valid package.json exports/provenance.",
      "check_id": "test",
      "target_file": "package.json"
    }
  ]
}
```

### Batch 2 — `epic-cs-007-readme-review`
- [ ] Rewrite/refine `README.md` for **both human and AI developers**: what the package does, when to use (and not use) it, preferred install command (exact pin for apps / semver range for peer deps), subpath exports & API summary, runtime/env constraints, and verification commands (`build`, `typecheck`, `test`, `smoke`).

```json epic-creator:task
{
  "task_id": "epic-cs-007-readme-review",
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

- [ ] `CODEOWNERS`, `.gitattributes` (`* text=auto eol=lf`) exist and LF line endings are enforced.
- [ ] `README.md` passes human + AI-developer clarity and public-repo hygiene review.
- [ ] `npm run typecheck`, `npm test`, `npm run build`, and `npm run smoke` pass.
