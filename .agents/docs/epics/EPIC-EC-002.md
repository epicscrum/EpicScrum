---
id: EPIC-EC-002
title: "Align @epicscrum/epic-creator publish.yml & Review README for Human & AI Devs"
priority: P2
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-ec-002-readme-review
base_branch: main
depends_on: []
implementing_repo: epicscrum/epic-creator
mode: solo
task_ids: [ec-002-publish-smoke-notify, ec-002-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/epic-creator/pull/12"
completed_task_ids: [ec-002-publish-smoke-notify, ec-002-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align @epicscrum/epic-creator publish.yml & Review README for Human & AI Devs

> **Deep-spec status:** Reviewed against `epicscrum/epic-creator` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/epic-creator` before compiling).

## Review Findings

- Reference gold-standard repo (`v1.0.1`, `MIT`): already has `.gitattributes`, `CODEOWNERS`, `CHANGELOG.md`, `scripts/smoke.mjs`, `exports["./package.json"]`, `publishConfig.provenance: true`, and dual ESM/CJS `tsconfig`. - **Real gap found:** `.github/workflows/publish.yml` does **not** run `npm run smoke` and does **not** call `reusable-notify-consumers.yml` (unlike `agent-framework` and the other packages). - `README.md` (164 lines) is well structured; review CLI flag examples (space-separated flags in `src/cli.ts`) and human + AI-developer clarity.

## Objective & User Stories

Close the `publish.yml` smoke/notify gap on `@epicscrum/epic-creator` and verify `README.md` matches `src/cli.ts` for human and AI developers.

## Blast Radius

`epicscrum/epic-creator`: `.github/workflows/publish.yml`, `README.md`, `CHANGELOG.md`.

## Atomic Subtasks

### Batch 1 — `ec-002-publish-smoke-notify`
- [ ] Add `npm run smoke` and optional `reusable-notify-consumers.yml` job to `.github/workflows/publish.yml` matching `agent-framework`.

```json epic-creator:task
{
  "task_id": "ec-002-publish-smoke-notify",
  "mode": "solo",
  "allowed_files": [
    ".github/workflows/publish.yml"
  ],
  "forbidden_touches": [
    "src/**",
    "tests/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-ec-publish-smoke",
      "description": "publish.yml runs npm run smoke before npm publish and includes reusable-notify-consumers.yml job.",
      "check_id": "codesentry"
    }
  ]
}
```

### Batch 2 — `ec-002-readme-review`
- [ ] Verify every CLI example in `README.md` matches `src/cli.ts` (space-separated flags, `--target-dir`, hub vs. local mode, `peerDependencies`).

```json epic-creator:task
{
  "task_id": "ec-002-readme-review",
  "mode": "solo",
  "allowed_files": [
    "README.md",
    "CHANGELOG.md"
  ],
  "forbidden_touches": [
    "src/**",
    "tests/**"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-ec-readme",
      "description": "README.md CLI examples match src/cli.ts and remain accurate for human and AI developers.",
      "check_id": "codesentry"
    }
  ]
}
```

## Closeout Loops: Lessons + Docs

- Docs: `README.md` and `CHANGELOG.md`.
- Lessons: Record any reusable alignment/packaging lesson in `.agents/lessons/` (or provide `lessons_none_reason` >= 20 chars).

## Binary Validation Gates

- [ ] `publish.yml` runs `npm run smoke` and wires consumer notification.
- [ ] `README.md` matches `src/cli.ts`.
- [ ] Existing tests, typecheck, build, and `smoke` pass.
