# `@epicscrum/agent-framework` — Architecture & Topology Specification

**Status:** Ratified  
**Date:** 2026-11-17  
**Companion Documents:**  
- [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)  
- [functional-scoping-apps-and-modules.md](./functional-scoping-apps-and-modules.md)

---

## 1. Purpose & Design Principle

`@epicscrum/agent-framework` is an environment-agnostic backlog, workflow-orchestration, and **binary loop validation** package installable into any `@epicscrum/*` application or module.

Its core architectural rule is **Invariant Core + Swappable Topology Profile**:
- The **Backlog Contract**, **Separation of Duties**, **Workspace Isolation**, and **Binary Validation Gate** never change.
- Only the **Topology Adapter** changes when a repository uses a different human/AI team structure—and teams can upgrade or switch topologies at any time via `npx @epicscrum/agent-framework switch`.

---

## 2. The Invariant Core (Shared Across All Topologies)

1. **Backlog & Work-Item Contract:**
   - Standardized Epic markdown (`EPIC-XXX-[slug].md`) with atomic subtasks, explicit `allowed_files`, `forbidden_touches`, and dependency links.
   - `DISPATCH.json` state machine: `QUEUED` → `CLAIMED` / `IN_PROGRESS` → `READY_FOR_AUDIT` → `COMPLETED` | `REVISE_REQUESTED`.
2. **Separation of Duties Law:**
   - The actor or session that executes **Build** cannot be the sole actor/session that approves **Verify/Audit** or **Merge/Release**.
3. **Workspace Isolation:**
   - Git feature branches and/or isolated worktrees (`wt-epic-*`) with port-collision guards across IDEs and parallel runners.
4. **Binary Loop Validation Gate (Exit Code `0`):**
   A work item can only transition to `COMPLETED` when every configured binary gate exits `0`:
   - `DISPATCH.json` schema valid
   - `git diff --name-only` strictly within `allowed_files`
   - `@epicscrum/codesentry scan` clean (including newly synced security/quality rules; for `develop` → `main` promotions, attach the attack-surface manifest and pass the [Phase 4 Two-Layer Security Gate](./phase4-security-gate-spec.md))
   - `tsc --noEmit` clean
   - `@epicscrum/testing` Vitest unit suite pass
   - `@epicscrum/testing` Playwright Loop 1 (builder targeted) / Loop 2 (full gate + evidence bundle) pass
   - Clean worktree ready for merge

---

## 3. Supported Team & Agent Topologies (7 Modes)

All 7 topologies map onto **4 Roles** (`Architect/PO`, `Builder`, `Verifier/Auditor`, `Merger/Release`), a **Concurrency Mode**, and a **Human Gate**:

| # | Topology ID | Role Assignment (`Plan` / `Build` / `Verify` / `Merge`) | Concurrency & Handoff | Best Used When… | Key Guardrail |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1** | `human-only` | Human / Human / Peer Human / Lead Human | Standard Git branches + PRs | Manual/regulated teams without AI agents | Identical `@epicscrum/codesentry` + `@epicscrum/testing` CI gates |
| **2** | `human-single-ai` | Human / AI / Human / Human | Single branch or 1 worktree | Fast prototyping (`BillSplitter`), small fixes | Loop 1 targeted tests keep human review fast |
| **3** | `dual-agent-loop` | Human + AI-1 / AI-2 / AI-1 / Human Gate | `DISPATCH.json` + isolated worktree (`Invoice-Manager` Sovereign Triad) | High-compliance production apps (`Invoice-Manager`, `ContactManager`) | Worktree + port isolation between IDE sessions |
| **4** | `team-single-ai` | Humans / Shared AI / Peer Human / Lead Human | PR-based; shared AI assistant | Small human team sharing one AI tool | Strict `allowed_files` + branch locks |
| **5** | `team-multi-ai` | Humans + AI / Paired AIs / Cross-Team AI + Human / Release Lead | Multi-branch / multi-worktree | Scaling multi-engineer + AI teams | **Backlog Claim Locking** (`claimed_by` + lease TTL) |
| **6** | `ai-dual-session` | AI (Session A) / AI (Session B) / AI (Session A) / Human Exception or Auto-Merge | Two isolated context windows; Session A dispatches, Session B builds | Cost-efficient autonomous batch work on one model | Binary Loop Validation is the non-negotiable final judge |
| **7** | `ai-swarm-pipeline` | Triage AI / Builder AI Pool / Verifier AI Pool / PR & Release AI | Queue-driven sharded worktrees | High-volume parallel backlogs across repos | **20% / 2-retry Circuit Breaker**, serialized merge queue, staging canary |

### 3.1 Configuration (`agent-framework.config.json`)

```json
{
  "topology": "dual-agent-loop",
  "roles": {
    "architect": "human+ai:agem",
    "builder": "ai:claude-code",
    "verifier": "ai:agem",
    "release": "human-gate"
  },
  "concurrency": {
    "mode": "isolated-worktree",
    "max_parallel_builders": 1,
    "claim_lock_ttl_minutes": 60
  },
  "human_gate": "pre-merge"
}
```

### 3.2 CLI Surface
- `npx @epicscrum/agent-framework init` — Interactive setup: asks for topology + active agent/IDE tools and scaffolds matching adapters.
- `npx @epicscrum/agent-framework switch <topology>` — Migrates adapters to a new topology without altering existing Epics or binary gates.
- `npx @epicscrum/agent-framework sync` — Updates managed fragments/scripts safely without clobbering app files.
- `npx @epicscrum/agent-framework validate [--loop=1|2]` — Executes the Binary Loop Validation Gate and outputs Exit Code `0` or structured failure diagnostics.

---

## 4. Safe Coexistence & Managed-Block Protocol

To prevent `@epicscrum/agent-framework`, `@epicscrum/codesentry`, and `@epicscrum/testing` from overwriting each other or clobbering app-specific rules (e.g., SARS in `Invoice-Manager`, POPIA in `ContactManager`):

1. **Managed Marker Blocks in `AGENTS.md` (Never Full-File Overwrites):**
   - `AGENTS.md` belongs to the **application**.
   - Each package only inserts/updates its own delimited block:
     ```markdown
     <!-- BEGIN @epicscrum/agent-framework v1.0.0 (managed — do not edit) -->
     - **Workflow Topology:** `dual-agent-loop` — see `.agents/managed/agent-framework/workflow.md`.
     <!-- END @epicscrum/agent-framework -->
     ```
   - Blocks in `AGENTS.md` stay to 2–3 pointer lines; detailed rules live in `.agents/managed/<package>/`.

2. **Namespaced `.agents/` Ownership:**
   - `.agents/managed/codesentry/` — owned by `@epicscrum/codesentry`
   - `.agents/managed/agent-framework/` — owned by `@epicscrum/agent-framework`
   - `.agents/managed/testing/` — owned by `@epicscrum/testing`
   - `.agents/custom/` and `.agents/lessons/` — owned by the **application** (never touched by packages)

3. **No Silent `postinstall` File Writes:**
   - `npm install` / `npm update` must never mutate `AGENTS.md` or `.agents/` automatically.
   - Updates run explicitly via `npx @epicscrum/<pkg> sync` or `npm run ecosystem:sync` so changes are visible in `git diff`.

4. **Checksum Drift Protection:**
   - Managed blocks and files are hashed in `.epicscrum/sync-manifest.json`. If a managed block was hand-edited, `sync` warns and refuses to overwrite unless `--force` is passed.
