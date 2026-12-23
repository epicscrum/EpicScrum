# `@epicscrum/agent-framework` v2.0.0 — AGem Gap Analysis & Architecture Proposal

> **Date:** 2026-12-22
> **Author:** AGem (Gemini — Orchestration, Verification & Governance side)
> **Status:** Draft Proposal for Claude Second-Opinion Review (Design Phase — **no code changes yet**)
> **Inputs:**
> - [`agent-framework-v2-handover.md`](./agent-framework-v2-handover.md)
> - [`agent-framework-spec.md`](./agent-framework-spec.md)
> - [`epic-backlog-schema.md`](./epic-backlog-schema.md)
> - [`testing-playwright-spec.md`](./testing-playwright-spec.md)
> - `<scratch-repo>/EpicScrum/Epic Creator/2026-12-22-ideal-epic-sprint-and-a2a-lifecycle.md`
> - Inspected repos: `epicscrum-org/agent-framework` (v1.1.2), `epicscrum-org/e2e-harness` (v1.2.0), `<consumer-app>/.agents/`

---

## Part A — AGem Gap Analysis (Orchestration, Review & Governance vs. v1.1.2)

Direct inspection of `agent-framework` (`src/schemas.ts`, `src/validator.ts`, `src/cli.ts`), `EpicScrum` specs, `e2e-harness`, `<consumer-app>`, and the local ECC GateGuard hook surfaced **7 structural gaps** and **1 verified pre-work update**:

| # | Gap | Concrete Evidence | Risk / Failure Mode | v2 Structural Fix |
| :- | :--- | :--- | :--- | :--- |
| **G1** | **Fail-open before claim** | `src/validator.ts` only checks `.agents/DISPATCH.json` when `validate` is run *after* coding. No `PreToolUse` or git hook blocks edits without an active lease. | Epics (like `EPIC-AF-005`) get built without any claim/dispatch and close by waiver. | Install repo `PreToolUse` + `.githooks/pre-commit` failing closed without a valid `CLAIMED`/`WORKING` task packet in `.agents/a2a/tasks/`. |
| **G2** | **Committed-diff bypass & repo-health-only gate** | `src/validator.ts` runs bare `git diff --name-only` (misses **staged**, **untracked**, and **already-committed branch changes** against base SHA—committing on a branch yields `0` changed files!). Also hardcodes `npx playwright test` in Loop 2 instead of `@epicscrum/e2e-harness` tiers and never checks task acceptance criteria. | A builder can commit out-of-scope files and trivially pass `allowed_files`; code passes `tsc`/`vitest` while missing scoped features. | Diff `git diff --name-only <base_sha>...HEAD` + `--cached` + `git ls-files --others --exclude-standard`; map `acceptance_criteria` 1:1 to checks; delegate E2E to `@epicscrum/e2e-harness` tiers; add gate self-tests verifying real tool invocations. |
| **G3** | **Visual state blindness** | Multi-state HTML mockups (e.g. a single mockup containing both `/auth/invite` 1st-visit and `/login` repeat-visit plus soft-lock/empty/expired states) have no frame manifest or pre-commit visual gate. | Partial UI ships (repeat-visit built, 1st-visit omitted) with no deterministic catch before manual human review. | `data-visual-id` frame manifest in HTML mockups + fast seeded Playwright capture (`reuseExistingServer: true`) + Two-Gear Judge (`gemini-decision-2` calibrated `5/5` gate + ephemeral subagent diff on `<= 4`). |
| **G4** | **Unenforced Git & release authority** | `src/schemas.ts` `TOPOLOGY_PRESETS` lists `roles.release`, but neither CLI nor hooks block a builder from pushing to `main`/`develop`/`staging`, merging PRs, or publishing npm packages. | Direct pushes to `main` and premature releases occur without PR or orchestrator sign-off. | `.githooks/pre-push` + `PreToolUse` command policy blocking `builder` role from protected branch pushes, `gh pr merge`, and `npm publish`. |
| **G5** | **Copy-paste A2A channel & unverified claims** | No `.agents/a2a/` schema exists. Context transfers via pasted prompts; claims in handoffs are not cross-checked against git SHAs, command exit receipts, or CI status. | Facts drift across turns (e.g., unverified CVE claims) and require repeated human copy-paste approvals. | File-based A2A v1.0 mailbox (`.agents/a2a/cards`, `tasks`, `messages`, `artifacts`) with Zod-validated artifacts and receipt verification inside `validate`. |
| **G6** | **Backlog schema divergence & missing CLI** | `epic-backlog-schema.md` defines `.agents/backlog/backlog.json` + `backlog:sync-github`, whereas production `<consumer-app>` uses `.agents/docs/epics/00-EPIC-index.md` + `backlog-defects.md` + `sprints/SPRINT-*.md`. `src/cli.ts` implements neither. | Drift between Markdown specs and JSON indexes; no automated GitHub Projects v2 sync or upstream issue routing. | Standardize Markdown (`00-EPIC-index.md` + `EPIC-*.md` + `SPRINT-*.md`) as sole git-tracked truth with derived `.epicscrum/backlog-cache.json` and `backlog push|pull|upstream` CLI. |
| **G7** | **Hook friction without claim awareness** | ECC GateGuard (`<claude-home>/plugins/cache/ecc/ecc/2.2.1/scripts/hooks/gateguard-fact-force.js`) blocks first-session routine Bash and first-touch Edit/Write on `.agents/**` while knowing nothing about task leases. | Wastes turns restating facts without improving blast-radius safety. | Configure `GATEGUARD_BASH_ROUTINE_DISABLED=1` and `GATEGUARD_EXEMPT_GLOBS=.agents/**` alongside v2's claim-aware `PreToolUse` hook (keeping destructive command guards intact). |

### Pre-Work Verification Update (2026-12-22)
- **Verified:** Live `geminiDocs` MCP tool calls (`gemini_search_docs` and `gemini_get_doc`) succeeded in Antigravity during v2 design, returning live `gemini-decision-2` / `ScoreQuestion` / `CreateDecisionRequest` docs.
- **Still unverified:** `claude mcp list` on a CLI-provisioned scratch repo, Antigravity unattended `mcp(<server>/*)` allow rule, VS Code Copilot loading `.mcp.json`, and legacy Gemini CLI writer.

---

## Part B — Protocol Evaluation (Google Developer's Guide to AI Agent Protocols)

Reference: `https://developers.googleblog.com/developers-guide-to-ai-agent-protocols/`

| Protocol | Decision | Rationale |
| :--- | :---: | :--- |
| **MCP** (Model Context Protocol) | **Adopt & extend** | Already implemented in `1.1.x` for live docs MCP (`gemini-api`, `claude-code`, `claude-platform`, `context7`). Extend with optional on-demand Chrome DevTools MCP guidance for CSS debugging. |
| **A2A v1.0** (Agent2Agent Protocol) | **Adopt (file-based binding)** | Standardizes cross-agent capability discovery, stateful task lifecycle (`INPUT_REQUIRED` for 1-turn plan checks), message ledger, and typed artifacts (`DataPart`/`FilePart`) over repo-local JSON—no network daemon required. |
| **UCP** (Universal Commerce Protocol) | **Reject** | Commerce/checkout domain; irrelevant to software engineering agent orchestration. |
| **AP2** (Agent Payment Protocol) | **Reject** | Payment authorization/mandates; irrelevant to dev tooling. |
| **A2UI** | **Defer** | Declarative UI rendering for agent responses; revisit only if EpicScrum builds an interactive Sprint dashboard UI. |
| **AG-UI** | **Defer** | Frontend real-time event streaming protocol; not needed for repo-local CLI/IDE workflows. |

### A2A v1.0 → Repo-Local `.agents/a2a/` Mapping

| A2A v1.0 Concept | Local Repo Path / Artifact | Role in Loop |
| :--- | :--- | :--- |
| **Agent Card** | `.agents/a2a/cards/<agent>.json` | Declares harnesses, MCP servers, subagents, skills, permitted roles, and quota profile for capability-based routing. |
| **Task** (`TASK_STATE_*`) | `.agents/a2a/tasks/<taskId>.json` | Replaces flat `DISPATCH.json`. States: `SUBMITTED` → `INPUT_REQUIRED` \| `WORKING` → `READY_FOR_AUDIT` → `COMPLETED` \| `REVISE_REQUESTED` \| `PAUSED_QUOTA_SAFE_HARBOUR` \| `BLOCKED_ESCALATED` \| `CANCELED`. |
| **Message Ledger** | `.agents/a2a/messages/<taskId>.jsonl` | Append-only structured `Message` entries (`sender`, `timestamp`, `kind`, `body_ref`) — zero pasted prompts. |
| **Artifacts** (`DataPart` / `FilePart`) | `.agents/a2a/artifacts/<taskId>/*.json` | Immutable `HandoffArtifact`, `VisualJudgeReport`, and `ReviewVerdict` referencing git SHAs and screenshot PNG paths. |

---

## Part C — The 5 Operating Modes & Deterministic Selection Matrix

### Triage Signals
Mode selection is driven by four measurable signals recorded in the Task Packet:
- **Blast Radius:** file count (`<= 2`, `3–10`, `> 10` or cross-module)
- **Risk Class:** `low` (docs/copy/config) | `medium` (feature/UI) | `high` (auth/security rules/billing/schema/release)
- **Capability Need:** single-agent sufficient vs. specialized tool/MCP/subagent required
- **Disjoint Parallelism:** number of independent tasks with 100% pairwise disjoint `allowed_files`

### Mode Matrix

| Mode | Trigger Conditions | Roles (Default / Single-Agent Fallback) | Hand-Off Artifacts | Gate Checks | Exit Criteria |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1. Solo Fast-Track** | `<= 2` files, `low` risk, no UI layout change | 1 active agent (Owner approves push/merge) | Lightweight `TaskPacket` (`mode: "solo"`) | `allowed_files` (`<base_sha>...HEAD`), `codesentry`, `tsc`, targeted `vitest` | Exit 0 + clean commit + PR approved by Owner |
| **2. Dual Simple** | `3–10` files or `medium` risk, no cross-phase ambiguity | Orchestrator/Verifier: `agem` · Builder: `claude` *(single-agent: Session A/B)* | `TaskPacket` + 1-turn Readiness + `HandoffArtifact` + `ReviewVerdict` | Mode 1 + `acceptance_criteria` + Tier 1 `e2e:changed` + Visual Gate (if UI) | `ReviewVerdict: COMPLETED`, Visual `5/5`, PR merged via Orchestrator |
| **3. Iterative A2A Complex** | Multi-phase Epic, `high` risk, or multi-state UI mockup | Orchestrator: `agem` · Builder: `claude` · Owner gate at mockup + pre-merge | Full `SPRINT-*.md` + `TaskPacket` + `INPUT_REQUIRED` Q&A + `VisualJudgeReport` + `ReviewVerdict` | Mode 2 + Subject-Expert check + Phase 4 Security Gate (for `main`) | All sprint tasks `COMPLETED`, staging Tier 2 `gate` green |
| **4. On-Demand Subagents** | Sub-task needs isolated specialist/context (e.g., `firestore-rules-author`, Gear 2 visual diff reviewer, `flutter_a11y_agent`, deep research) | Parent agent invokes ephemeral specialist; returns structured artifact only | Subagent `DataPart` JSON report attached to parent Task | Specialist validator (e.g., `test:rules`, rubric diff schema) | Parent absorbs artifact without polluting main context |
| **5. Disjoint-Glob Swarm** | **`>= 4` independent tasks** AND **100% pairwise disjoint `allowed_files`** AND **sharded worktrees** | Orchestrator/Triage: `agem` · Builder Pool (worktrees) · Verifier Pool | Per-shard `TaskPacket` + serialized merge queue | Per-shard Mode 2 + **2-failure / 20% Circuit Breaker** | All shards verified, merged sequentially into integration branch |

---

## Part D — Proposed v2.0.0 Schemas (Zod v4), Hooks, CLI & Migration

### 1. Core Zod v4 Schema Sketches

```ts
// .agents/a2a/cards/<agent>.json
export const AgentCardSchema = z.object({
  id: z.string().min(1),                       // e.g. "agem", "claude-code"
  version: z.literal("2.0"),
  harnesses: z.array(z.string().min(1)),       // e.g. ["antigravity-cli", "claude-code"]
  mcp_servers: z.array(z.string().min(1)),     // e.g. ["geminiDocs", "chrome-devtools"]
  subagents: z.array(z.string().min(1)),       // e.g. ["firestore-rules-author", "visual-diff"]
  permitted_roles: z.array(z.enum(["orchestrator", "builder", "verifier", "release"])),
  quota_profile: z.object({
    window_5h_soft_pct: z.number().min(50).max(95).default(80),
    window_5d_soft_pct: z.number().min(50).max(95).default(80),
  }),
});

export const TaskStateSchema = z.enum([
  "SUBMITTED",
  "INPUT_REQUIRED",
  "WORKING",
  "READY_FOR_AUDIT",
  "REVISE_REQUESTED",
  "PAUSED_QUOTA_SAFE_HARBOUR",
  "BLOCKED_ESCALATED",
  "COMPLETED",
  "CANCELED",
]);

// .agents/a2a/tasks/<taskId>.json
export const TaskPacketSchema = z.object({
  schema_version: z.literal("2.0"),
  task_id: z.string().min(1),
  epic_id: z.string().min(1),
  sprint_id: z.string().optional(),
  mode: z.enum(["solo", "dual-simple", "a2a-complex", "subagent", "swarm"]),
  state: TaskStateSchema,
  assigned_to: z.string().min(1),
  reviewer: z.string().min(1),
  claimed_by: z.string().nullable().default(null),
  lease_expires_at: z.iso.datetime().nullable().default(null),
  base_branch: z.string().min(1),
  base_sha: z.string().min(7),
  worktree_path: z.string().optional(),
  worktree_port: z.number().int().min(1024).max(65535).optional(),
  preseeded_context: z.array(z.object({ path: z.string(), symbols: z.array(z.string()).default([]) })).default([]),
  allowed_files: z.array(z.string().min(1)).min(1),
  forbidden_touches: z.array(z.string().min(1)).default([]),
  acceptance_criteria: z.array(z.object({
    id: z.string().min(1),
    description: z.string().min(1),
    check: z.string().min(1), // test file, CLI command, or visual_id
  })).min(1),
  visual_targets: z.array(z.object({
    visual_id: z.string().min(1),
    mockup_file: z.string().min(1),
    route: z.string().min(1),
    viewport: z.string().regex(/^\d+x\d+$/),
    storage_state: z.string().optional(),
    fixture_seed: z.string().optional(),
    required_elements: z.array(z.string().min(1)),
  })).default([]),
  retry_count: z.number().int().min(0).default(0),
  max_retries: z.number().int().min(1).max(3).default(2),
  failure_signatures: z.array(z.string()).default([]), // same signature x2 -> BLOCKED_ESCALATED
});

// .agents/a2a/artifacts/<taskId>/handoff.json
export const HandoffArtifactSchema = z.object({
  task_id: z.string().min(1),
  actor: z.string().min(1),
  head_sha: z.string().min(7),
  tree_sha: z.string().min(7),
  summary: z.string().min(1),
  receipts: z.array(z.object({
    check: z.string().min(1),
    command: z.string().min(1),
    exit_code: z.number().int(),
    timestamp: z.iso.datetime(),
  })),
  open_questions: z.array(z.string()).default([]),
});

// .agents/a2a/waivers.jsonl (append-only)
export const WaiverRecordSchema = z.object({
  epic_id: z.string().min(1),
  task_id: z.string().optional(),
  gate_name: z.string().min(1),
  reason: z.string().min(10),
  approved_by: z.string().min(1),
  timestamp: z.iso.datetime(),
});

// .agents/a2a/budget-ledger.json
export const BudgetLedgerSchema = z.object({
  agent: z.string().min(1),
  window_5h_est_pct: z.number().min(0).max(100),
  window_5d_est_pct: z.number().min(0).max(100),
  throttle_seen_at: z.iso.datetime().nullable().default(null),
  updated_at: z.iso.datetime(),
});
```

### 2. Visual Gate Integration (`validate --visual`)
- **Reuse existing dev server:** `playwright` capture script connects to `http://localhost:${worktree_port}` (`reuseExistingServer: true`), verifies served worktree SHA/CWD health endpoint (via `@epicscrum/e2e-harness/run-guard`), injects `storageState` + fixtures, captures each `data-visual-id` once (toggling dark-mode / brand-sync in-place), checks `Option C` geometry + `0` console/network errors.
- **Gear 1 (`gemini-decision-2`, `POST /v1beta/decisions`):** 0 output tokens, `$0.10 / 1M` input tokens. `NoulQuestion` (`>= 0.90`) per required element + `ScoreQuestion` (`1..5` rubric, dynamic dates/IDs ignored). Only `5/5` + all elements present proceeds to code-health checks.
- **Gear 2 (ephemeral visual-review subagent):** Only runs on frames scoring `<= 4`; returns structured `{ visual_id, score, missing_elements, layout_mismatches, token_drifts }` into `REVISE_REQUESTED`.

### 3. Structural Hooks & Separation of Duties
- **`PreToolUse` hook (Builder harness):** Denies `Edit`/`Write` unless an active task in `.agents/a2a/tasks/` has `state === "WORKING"` and `claimed_by === active_agent` and the target path matches `allowed_files` (and not `forbidden_touches`). Denies `git push` to protected branches (`develop`, `staging`, `main`), `gh pr merge`, and `npm publish` for `builder` role.
- **Git hooks (`.githooks/pre-commit`, `.githooks/pre-push`):** Mirrors claim, `allowed_files`, and protected-branch rules so CLI and IDE runs obey the same law.
- **GateGuard alignment:** Document and optionally scaffold `GATEGUARD_BASH_ROUTINE_DISABLED=1` and `GATEGUARD_EXEMPT_GLOBS=.agents/**`.

### 4. Proposed CLI Surface & Gate Self-Tests
- `agent-framework claim <taskId> --agent=<id>` — locks lease (`WORKING` / `CLAIMED`) after checking `budget-check`.
- `agent-framework readiness <taskId> --accept | --ask="<question>"` — records the 1-turn Plan Readiness Check.
- `agent-framework handoff <taskId> --summary="..."` — emits `HandoffArtifact` with real `head_sha`, `tree_sha`, and receipts.
- `agent-framework validate [--visual] [--tier=changed|gate|full] [--online]` — checks task schema, `<base_sha>...HEAD` + staged + untracked `allowed_files`, acceptance criteria, Two-Gear Visual Gate, `@epicscrum/codesentry scan`, `tsc --noEmit`, `vitest`, `@epicscrum/e2e-harness` tier, docs MCP, and waiver ledger.
- `agent-framework backlog push|pull|upstream` — Markdown `00-EPIC-index.md` / `SPRINT-*.md` ↔ GitHub Projects v2 + upstream issue creation.
- `agent-framework budget-check` — evaluates rolling 5h/5d Safe-Harbour watermarks.
- `agent-framework migrate` — migrates v1.x `agent-framework.config.json` & `.agents/DISPATCH.json` to v2 `.agents/a2a/`.
- **Gate self-tests:** Unit tests assert exact scoped command strings (`npx @epicscrum/codesentry scan`, never bare `codesentry`), verify committed-branch diff detection catches out-of-scope commits, and verify missing/expired task claims fail closed.

### 5. `2.0.0` Migration Plan (Zod v4 & Real-Install Matrix)
- Bump `zod` peer/dev range from `>=3.23 <4` to `>=4 <5` (clearing `GHSA-mrhx-c7xc-m3w5` properly across `agent-framework` and aligning with `e2e-harness` and `testing` rollout order).
- Keep a temporary read-only shim so `validate` prints a clear migration command when it finds legacy v1 `.agents/DISPATCH.json`.
- Real-install validation matrix before tagging `v2.0.0`: Claude Code (`claude mcp list` + `PreToolUse` hook + VS Code extension), Antigravity CLI (`agy` + `mcp(<server>/*)` unattended rule + phone push confer test), Codex (`0.179+` trusted `.codex/config.toml`), and a fixture Next.js app exercising `validate --visual`.

---

## Part E — Review Checklist for Claude (Build & Protocol Second Opinion)

Please write your combined **independent Build/CLI/Harness Gap Analysis** and **second-opinion critique of Parts A–D** to:

`<workspace>/EpicScrum/app_module_ development/agent-framework-v2-claude-review.md`

Specifically, please inspect and weigh in on:
1. **Independent repo gaps (`epicscrum-org/agent-framework/src` & `tests`):** Anything AGem missed in `docs/`, `managed-block.ts`, `cli.ts`, `schemas.ts`, `validator.ts`, or `postbuild.mjs` (CJS/ESM dual build compatibility with Zod v4).
2. **Claude Code VS Code extension `PreToolUse` hooks on Windows:** Exact hook config location (`.claude/settings.json`), stdin/stdout contract, PowerShell/Git Bash quoting edge cases, and whether `GATEGUARD_BASH_ROUTINE_DISABLED=1` / `GATEGUARD_EXEMPT_GLOBS=.agents/**` behave as documented in your session.
3. **Zod v4 migration & consumer compatibility:** Order of upgrades across `agent-framework`, `e2e-harness`, `testing`, and downstream Next.js apps still on Zod 3.
4. **Markdown parser contract for `00-EPIC-index.md` & `SPRINT-*.md`:** How to keep parsing strict, zero-dependency, and unambiguous (YAML frontmatter vs. table regex) for `backlog push|pull`.
5. **Visual Gate ergonomics (`validate --visual`):** Playwright capture reuse of `localhost` dev servers + `gemini-decision-2` invocation (API key env var, offline/fallback behavior when no `GEMINI_API_KEY` is set on a builder machine).
6. **Optional Part 3 pre-work:** If practical in a scratch directory without touching user-global config, run `claude mcp list` on a CLI-provisioned repo to close the remaining unverified MCP item.
7. **Anything we over-engineered:** Flag where overhead could be trimmed so a 1-line fix stays effortless.
