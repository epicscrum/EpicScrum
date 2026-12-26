---
id: EPIC-OV-005
title: "Align Private Hybrid Repo OmniVision-AI Build, Maintenance & README"
priority: P2
phase: Phase 3
status: COMPLETED
target_branch: feature/epic-ov-005-align-baseline
base_branch: main
depends_on: []
implementing_repo: epicscrum/OmniVision-AI
mode: dual-simple
task_ids: [ov-005-baseline-and-ci-strategy, ov-005-readme-review]
completed_at: 2026-12-26
completion_ref: "https://github.com/epicscrum/OmniVision-AI/pull/2"
completed_task_ids: [ov-005-baseline-and-ci-strategy, ov-005-readme-review]
docs_updated: ["README.md"]
lessons_none_reason: "Cross-repo alignment lessons captured in PR summaries and EpicScrum session notes."
---

# Align Private Hybrid Repo OmniVision-AI Build, Maintenance & README

> **Deep-spec status:** Reviewed against `epicscrum/OmniVision-AI` local checkout. Ready for sprint scheduling and `epic-creator backlog compile` (ensure `@epicscrum/agent-framework` is initialized in `epicscrum/OmniVision-AI` before compiling).

## Review Findings

- **Private hybrid repo** (Next.js + Genkit + Firebase app **and** `packages/` service module `@epicscrum/omnivision-document-scanner`); root `package.json` is `0.1.0`. - Already has `.gitattributes`, `agent-framework.config.json`, `codesentry.config.mjs`, `.npmrc`, `AGENTS.md`, `ecosystem:sync`, and a 131-line `README.md`. - Missing: `CODEOWNERS`, `CHANGELOG.md`, and lean **private-repo CI policy** (no root `ci.yml`/`publish.yml` because paid GitHub Actions minutes apply to private repos).

## Objective & User Stories

Align `epicscrum/OmniVision-AI` to the org maintenance and README baseline while explicitly accounting for **private-repo GitHub Actions cost limits** and separating app vs. published service-module guidance.

## Blast Radius

`epicscrum/OmniVision-AI`: `CODEOWNERS`, `CHANGELOG.md`, `README.md`, optional lean workflow doc.

## Atomic Subtasks

### Batch 1 — `ov-005-baseline-and-ci-strategy`
- [ ] Add `CODEOWNERS` and `CHANGELOG.md` matching org convention.
- [ ] Document lean private-repo CI/verification strategy (local pre-commit/gate checks + manual or tag-only CI to avoid unnecessary paid Actions minutes).

```json epic-creator:task
{
  "task_id": "ov-005-baseline-and-ci-strategy",
  "mode": "dual-simple",
  "allowed_files": [
    "CODEOWNERS",
    "CHANGELOG.md",
    "docs/**"
  ],
  "forbidden_touches": [
    "src/**",
    "firestore.rules",
    "apphosting.yaml",
    ".env*"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-ov-baseline",
      "description": "CODEOWNERS and CHANGELOG.md exist and lean private-repo CI/release strategy is documented.",
      "check_id": "codesentry"
    }
  ]
}
```

### Batch 2 — `ov-005-readme-review`
- [ ] Review root `README.md` (131 lines) for human + AI-developer clarity, separating app runtime instructions from `@epicscrum/omnivision-document-scanner` package consumption. Keep private details strictly inside this private repo.

```json epic-creator:task
{
  "task_id": "ov-005-readme-review",
  "mode": "solo",
  "allowed_files": [
    "README.md"
  ],
  "forbidden_touches": [
    "src/**",
    "firestore.rules",
    ".env*"
  ],
  "acceptance_criteria": [
    {
      "id": "ac-ov-readme",
      "description": "README.md clearly distinguishes the OmniVision app from the published @epicscrum/omnivision-document-scanner package for human and AI developers.",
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
- [ ] Lean private-repo CI strategy is documented.
- [ ] `README.md` clearly separates app vs. service-module usage.
- [ ] Local `typecheck`, `test`, and `build` pass.
