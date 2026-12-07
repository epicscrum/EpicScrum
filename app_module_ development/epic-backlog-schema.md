# `@epicscrum/agent-framework` — Unified Epic & Backlog Schema

**Status:** Ratified  
**Date:** 2026-11-17  
**Applies To:** All `@epicscrum/*` Modules and Applications  
**Companion Spec:** [agent-framework-spec.md](./agent-framework-spec.md)

---

## 1. Repository Backlog Layout

Every participating repository stores its backlog under `.agents/backlog/` (owned by the repo, never overwritten by `sync`):

```text
.agents/backlog/
├── backlog.json                 # Machine-readable epic index & dependency graph
├── ROADMAP.md                   # Human-readable phased summary
└── epics/
    └── EPIC-<SCOPE>-001-<slug>.md
```

---

## 2. `backlog.json` Index Schema

```json
{
  "$schema": "https://epicscrum.dev/schemas/backlog.v1.json",
  "repo": "Invoice-Manager",
  "kind": "app",
  "topology": "dual-agent-loop",
  "github_project": {
    "owner": "ColinCullis",
    "project_number": 1,
    "project_url": "https://github.com/users/ColinCullis/projects/1",
    "views": {
      "kanban": "Kanban",
      "roadmap": "Roadmap"
    },
    "sync_mode": "bidirectional-grooming"
  },
  "epics": [
    {
      "id": "EPIC-INV-101",
      "title": "Adopt @epicscrum/codesentry & remove embedded codesentry/",
      "phase": "Phase 2",
      "priority": "P0",
      "status": "QUEUED",
      "depends_on": ["EPIC-CS-001"],
      "target_branch": "feature/epic-inv-101-adopt-codesentry",
      "spec_path": ".agents/backlog/epics/EPIC-INV-101-adopt-codesentry.md",
      "start_date": "2026-11-18",
      "target_date": "2026-11-22",
      "github_issue_number": 42,
      "github_project_item_id": "PVTI_lA..."
    }
  ]
}
```

### Status State Machine (Binary Transitions)
`QUEUED` → `CLAIMED` → `IN_PROGRESS` → `READY_FOR_AUDIT` → `COMPLETED` | `REVISE_REQUESTED`

- **Dependency Law:** An Epic with incomplete `depends_on` items cannot transition out of `QUEUED`.
- **Claim Lock Law (Swarm / Multi-Pair Topologies):** Transitioning to `CLAIMED` writes `claimed_by` and `lease_expires_at` into `DISPATCH.json` so two builders never pick the same Epic.

---

## 3. Epic Specification Contract (`EPIC-<SCOPE>-XXX-<slug>.md`)

Every Epic markdown file must contain these 4 sections:

```markdown
# EPIC-<SCOPE>-XXX: <Title>

> **Priority:** P0 | P1 | P2 | P3
> **Phase:** Phase 2 | Phase 3
> **Status:** QUEUED | CLAIMED | IN_PROGRESS | READY_FOR_AUDIT | COMPLETED | REVISE_REQUESTED
> **Dependencies:** [EPIC-YYY, None]
> **Target Branch:** `feature/epic-<scope>-xxx-<slug>`

## 1. Objective & Success Criteria
- **Goal:** Concise outcome statement.
- **Success Criteria:** Measurable, binary-verifiable conditions.

## 2. Blast Radius & Boundaries
- **Allowed Files:** `["src/...", "package.json"]`
- **Forbidden Touches:** `["firestore.rules", "unrelated domains"]`
- **Required Modules:** `["@epicscrum/codesentry", "@epicscrum/testing"]`

## 3. Atomic Subtasks (1–3 Turn Units)
- [ ] Subtask 1
- [ ] Subtask 2

## 4. Binary Loop Validation Gates (Exit Code 0)
- [ ] `DISPATCH.json` schema valid
- [ ] `git diff --name-only` strictly within `allowed_files`
- [ ] `npx @epicscrum/codesentry scan` clean
- [ ] `npx tsc --noEmit` clean
- [ ] `@epicscrum/testing` Vitest unit suite pass
- [ ] `@epicscrum/testing` Playwright Loop 1 (Builder) / Tier A (Gatekeeper, ≤15 min, 1 worker) pass
- [ ] Clean worktree & ready for merge
```

---

## 4. GitHub Projects v2 Integration (Kanban & Roadmap Views)

Every app and module repository links its `backlog.json` to a dedicated **GitHub Project v2** (with both **Kanban** and **Roadmap** views) so humans and agents can groom, prioritize, and inspect progress visually.

### 4.1 Required Project Fields & Views
- **Kanban View (`Status` columns):**
  - `QUEUED` → **Queued**
  - `CLAIMED` / `IN_PROGRESS` → **In Progress**
  - `READY_FOR_AUDIT` → **Ready for Audit**
  - `REVISE_REQUESTED` → **Revise Requested**
  - `COMPLETED` → **Done**
- **Roadmap View (Timeline):** Uses `start_date` and `target_date` per Epic, grouped by `phase` (`Phase 2`, `Phase 3`) and filterable by `priority` (`P0`–`P3`) and `repo`/`kind`.
- **Idempotent Linking:** Each Epic stores `github_issue_number` and `github_project_item_id` in `backlog.json` so repeated syncs update existing cards rather than creating duplicates.

### 4.2 Bidirectional Grooming vs. Binary Completion Law
- **Sync Command:** `npx @epicscrum/agent-framework backlog:sync-github`
- **Human Grooming (GitHub → `backlog.json`):** Humans can reprioritize (`P0`–`P3`), adjust `phase`, or update `start_date` / `target_date` in GitHub Projects and pull those changes into `backlog.json`.
- **Binary Completion Authority (`backlog.json` → GitHub):** Only the Binary Loop Validation Gate may transition an Epic to `COMPLETED` / **Done**. If a card is manually dragged to **Done** in GitHub without `status: "COMPLETED"` in `backlog.json`, the next sync flags the drift and reverts the board status until Exit Code `0` validation passes.
