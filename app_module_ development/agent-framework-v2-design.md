# `@epicscrum/agent-framework` v2.0.0 — Unified Design Document

> **Status:** Ratified Design — Ready for Pre-Build Readiness Check (`EPIC-AF-006`)
> **Date:** 2026-12-22
> **Authors:** AGem (Orchestrator/Reviewer) & Claude Code (Builder/Protocol Review), approved by Repository Owner
> **Implementing Repo:** `epicscrum/agent-framework` (Public)
> **Companion Docs:** [`EPIC-AF-006-v2-core-claims-handoff-and-gates.md`](./EPIC-AF-006-v2-core-claims-handoff-and-gates.md) · [`agent-framework-v2-agem-proposal-and-gap-analysis.md`](./agent-framework-v2-agem-proposal-and-gap-analysis.md) · [`agent-framework-v2-claude-review.md`](./agent-framework-v2-claude-review.md)

---

## 0. Context & Phasing Note (Shared Alignment for AGem & Claude)

This document reconciles AGem's orchestration/governance proposal and Claude's trust-model and code-level review into one buildable architecture.

### Full Ecosystem Vision (Stages 0–6)
The long-term lifecycle spans interactive scoping, frontmatter-driven `EPIC-*.md` / `SPRINT-*.md` files generating `00-EPIC-index.md` with two-way GitHub Projects v2 sync, cross-repo `backlog upstream` issue routing, multi-state `data-visual-id` frontend mockups verified against a live localhost dev server with a calibrated `gemini-decision-2` Two-Gear Visual Judge, Safe-Harbour quota parking, and mobile confer alerts.

### Why We Phased It (Adopting Claude's Scope Cut & Trust Model)
Shipping the entire ecosystem vision in `2.0.0` would bloat the 1-line fix path and delay closing the core trust defects surfaced in the `v1.1.x` retrospective. Therefore, delivery is split into three clean releases:

| Release | Epic(s) | Scope |
| :--- | :--- | :--- |
| **`v2.0.0` Core** *(Build First)* | [`EPIC-AF-006`](./EPIC-AF-006-v2-core-claims-handoff-and-gates.md) | Tamper-checked A2A-inspired claims/handoffs, RCE-free named `checks` config, fixed glob & git blast-radius diffing, shared `<git-common-dir>` live claims, 1-step `claim --quick`, `validate --json` & `--ci`, `zod/v4` dual-compatible schemas (`>=3.25.28 <5`), CJS smoke, `publish.yml` release guards, and 12-scenario temp-git-repo fixture tests. |
| **`v2.0.1`** *(Prerequisite Patch)* | `EPIC-AF-006b` | Additive subpath exports `./tasks`, `./claims`, `./validate` (non-breaking peer contract for `@epicscrum/epic-creator`). |
| **`v2.1.0`** *(Superseded)* | ~~`EPIC-AF-007`~~ → **`EPIC-EC-001`** | Moved to standalone opt-in package **`@epicscrum/epic-creator`** (`epicscrum/epic-creator`) requiring peer `@epicscrum/agent-framework >=2.0.1 <3`. See [`EPIC-AF-007-epic-sprint-and-backlog-management.md`](./EPIC-AF-007-epic-sprint-and-backlog-management.md). |
| **`v2.2.0`** | `EPIC-E2E-002` & `EPIC-AF-008` | Deterministic `data-visual-id` Playwright capture + `NODE_ENV === "development"` `/__epicscrum_dev_id` handshake in `@epicscrum/e2e-harness` + opt-in `VisualJudge` plugin (seeded fixtures only); Mode 5 Swarm runner & native harness quota telemetry. |

---

## 1. Resolved Owner Decisions (Closing All 10 Open Questions)

| # | Question | Locked Decision |
| :- | :--- | :--- |
| **1** | **Server-side GitHub enforcement, branch model & Actions minutes** | Enable branch rulesets on protected branches (**apps:** 4-branch `main`/`develop`/`staging`; **modules:** 2-branch trunk `main`, configurable via `protected_branches`, default `["main", "develop", "staging"]`), `v*` tag protection, `CODEOWNERS` on `agent-framework.config.json` and `.agents/a2a/**`, and a protected GitHub Environment on `publish.yml`. Public repos (`agent-framework`, etc.) have unlimited free Actions minutes. Private consumer apps run `agent-framework validate --ci` as a ~2s step inside their existing lint/typecheck job (`concurrency: cancel-in-progress: true`, zero extra container boot minutes). |
| **2** | **Public-repo lockdown & zero-fingerprint hygiene** | Public package repos set **Pull requests → Collaborators only**, disable public Issues/Discussions/Wiki, enable org-wide **Interaction limits → Limit to repository collaborators** (renewable via scheduled workflow), and disable Fork PR Actions workflows. Public repos must never contain private app routes, staging URLs, collection names, waivers, or local machine paths. Dev-only handshake routes (in `EPIC-E2E-002`) are gated strictly behind `NODE_ENV === "development"`. |
| **3** | **Zod v4 strategy** | Audit across all 17 local repos confirmed **0 repos import `@epicscrum/agent-framework/schemas` in code**, and all Zod-using apps are on `^3.25.x`. The S8 Zod matrix check revealed that `3.25.1`–`3.25.27` lack a physical `zod/v4` folder needed by CJS `node10` type resolution; **`3.25.28`–`4.6.7` build and pass cleanly**. Ship `peerDependencies.zod: ">=3.25.28 <5"` with `scripts/smoke.mjs` verifying both ESM and CJS builds and CI testing both the floor and latest `4.x`. |
| **4** | **Waivers & 1-line fix overhead** | **Human Owner only** approves waivers (`approved_by: "human:<id>"`, `scope`, `expires_at`, `waiver_ref` required; verified via git history + `CODEOWNERS`). Use `agent-framework claim --quick <files...>` for 1-step Mode 1 Solo fixes (`base_sha = HEAD`, `allowed_files`, `gate:default`). **No** unclaimed trivial lane — "no claim = no work" stays 100% invariant. |
| **5** | **Live claim location** | `$(git rev-parse --git-common-dir)/agent-claims/<taskId>.json` — shared across all local worktrees, never committed. Cross-machine exclusivity (not in `v2.0.0`) requires a git ref or GitHub issue assignment; this limit is documented explicitly. |
| **6** | **Role vocabulary** | Unified on **`orchestrator`, `builder`, `reviewer`, `releaser`**. `migrate` maps v1 `architect → orchestrator`, `verifier → reviewer`, `release → releaser`. |
| **7** | **Protocol profile naming** | Described as an **"A2A-inspired file-based profile"** (not claiming full HTTP/JSON-RPC A2A v1.0 wire conformance). MCP is adopted and extended for docs; UCP and AP2 are rejected; A2UI and AG-UI are deferred. |
| **8** | **Backlog source of truth (`EPIC-AF-007`)** | Strict YAML frontmatter subset in `EPIC-*.md` / `SPRINT-*.md` is the source of truth. `00-EPIC-index.md` tables are auto-generated inside a managed marker block via `backlog index --write` (`backlog check` fails on drift; `backlog migrate-index` preserves legacy delivery notes). |
| **9** | **Visual Judge placement (`EPIC-E2E-002`)** | Deterministic capture lives in `@epicscrum/e2e-harness`. External model scoring (`gemini-decision-2` Gear 1 + ephemeral subagent Gear 2) sits behind an opt-in `VisualJudge` interface using seeded fixtures only (`judge: "required" | "optional"` handles missing `GEMINI_API_KEY` explicitly; never silently passes). |
| **10** | **GateGuard compatibility** | Strictly opt-in (`init --gateguard-compat`), never enabled by default, never touching user-global config. |

---

## 2. Reconciled Gap Matrix (`G1–G7` + `C1–C12`)

| ID | Gap Summary | Target Release & Subtask |
| :--- | :--- | :--- |
| **G1** | Fail-open before claim (no hook blocking unclaimed edits) | `v2.0.0` — `EPIC-AF-006` S4, S5 |
| **G2, C2** | Bare `git diff --name-only` misses committed, staged, untracked, deleted, renamed, and non-ASCII paths | `v2.0.0` — `EPIC-AF-006` S3 |
| **C1** | `globToRegex` mishandles `**/`, `?`, dotfiles, and Windows case sensitivity | `v2.0.0` — `EPIC-AF-006` S3 |
| **C3** | Gate commands hard-coded to `tsc` / `vitest` / `playwright` | `v2.0.0` — `EPIC-AF-006` S2 (`checks` map) |
| **C4** | CJS build (`exports.require`) never smoke-tested in CI | `v2.0.0` — `EPIC-AF-006` S0, S8 |
| **C5** | `findPackageVersion` falls back to `"0.0.0"` on unusual runners | `v2.0.0` — `EPIC-AF-006` S6 |
| **C6, G4** | `publish.yml` lacks tag/ancestor guards and pinned workflow ref; push/merge authority unenforced server-side | `v2.0.0` — `EPIC-AF-006` S5, S8 + Owner rulesets |
| **C7, G5** | No `validate --json`, no schema-validated handoff/verdict artifacts, self-reported receipts | `v2.0.0` — `EPIC-AF-006` S2, S6, S7 |
| **C8, C9** | Free-form role strings and 3 drifted role vocabularies | `v2.0.0` — `EPIC-AF-006` S2 |
| **C10** | Gate self-tests check strings only, never real fixture git repos | `v2.0.0` — `EPIC-AF-006` S9 (12 scenarios) |
| **C11** | Ambiguous `null` skip vs. pass in validation output | `v2.0.0` — `EPIC-AF-006` S7 (`skipped_not_configured`) |
| **C12** | Zod 3.25 ships `zod/v4` subpath for dual compatibility | `v2.0.0` — `EPIC-AF-006` S0, S1 |
| **G7** | Optional GateGuard coexistence (`GATEGUARD_BASH_ROUTINE_DISABLED`, `GATEGUARD_EXEMPT_GLOBS`) | `v2.0.0` — `EPIC-AF-006` S5 (`--gateguard-compat`) |
| **G6** | Backlog schema divergence (`backlog.json` vs. `00-EPIC-index.md`) & missing GitHub Projects v2 sync | `v2.1.0` — `EPIC-AF-007` |
| **G3** | Multi-state visual mockup enumeration & calibrated `VisualJudge` | `v2.2.0` — `EPIC-E2E-002` |

---

## 3. Topologies (Repo Roster) vs. Operating Modes (Task Execution)

- **Topology (repo-level roster in `agent-framework.config.json`):** Declares *who and what is available* (`roles`, `permissions`, `max_mode`, `risk_floors`, `checks`).
- **Mode (per-task execution field in `TaskPacket`):** Declares *how one task runs*. `validate` computes blast radius (file count) and path-based `risk_floors` (`.github/**`, `package.json`, `agent-framework.config.json`, `firestore.rules`, auth/billing globs force `high`). `validate` may **raise**, never lower, the declared mode.

| Mode | Trigger / Computed Signals | Roles (Default / Single-Agent Fallback) | Artifacts | Gate Checks | Exit Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. `solo`** | `<= 2` repo files, `low` risk (recomputed from real diff, excluding own `.agents/a2a/**` files; rejected if `> 2` files or any `medium`/`high` risk-floor path touched) | 1 active agent (`claim --quick <files...>`) | Minimal `TaskPacket` (6 required fields) | `allowed_files` + `gate:default` + Mode 1 signal recomputation | Exit 0 + PR + CI check |
| **2. `dual-simple`** | `3–10` files or `medium` risk | `orchestrator`/`reviewer` + `builder` *(or Session A/B)* | `TaskPacket` + optional readiness + `HandoffArtifact` + `ReviewVerdict` | Mode 1 + packet `check_id`s + `ValidationReport` | `COMPLETED` citing Exit-0 report SHA |
| **3. `a2a-complex`** | Multi-phase Epic, `high` risk, or multi-state UI | `orchestrator` + `builder` + Owner gate | Full `TaskPacket` + **mandatory 1-turn readiness** (`INPUT_REQUIRED`) + messages + artifacts | Mode 2 + required high-risk checks | All tasks `COMPLETED` + PR merged |
| **4. Embedded `subagent_calls[]`** | Specialist isolation (not a top-level `TaskPacket`) | Parent spawns ephemeral specialist | Returned `DataPart` JSON attached to parent task | Specialist check ID on parent | Parent absorbs artifact |
| **5. `swarm`** *(spec only in v2.0.0; impl in `EPIC-AF-008`)* | `>= 4` tasks AND 100% pairwise disjoint `allowed_files` AND no task reads (`preseeded_context`) a file another writes | `orchestrator` + worktree builder pool | Per-shard `TaskPacket` + serialized merge queue | Per-shard Mode 2 + 2-failure / 20% circuit breaker | Sequential verified merge |

---

## 4. Trust Model, Schemas (`zod/v4`) & State Transition Table

### Trust-Model Guarantees
1. **No RCE from agent-writable packets:** `TaskPacket.acceptance_criteria[]` references named **`check_id`** keys only — never raw shell commands. Check commands live solely in `agent-framework.config.json` (`checks` map), protected by `CODEOWNERS` and `forbidden_touches`. Typed `target_file` arguments must match `allowed_files`.
2. **Receipts are hints, never proof:** `HandoffArtifact` may list builder-observed receipts, but `validate` re-runs configured checks itself (or reads CI results for `head_sha`). A `ReviewVerdict` may only cite the hash of a `ValidationReport` generated by `validate --json` or CI.
3. **Non-circular two-anchor packet immutability:** `base_sha` is the code diff ancestor on `base_branch` (verified via `git merge-base --is-ancestor <base_sha> HEAD`), **never** the commit that introduces the packet. `validate` finds `packet_origin_sha` — the earliest commit in `<base_sha>..HEAD` adding `.agents/a2a/tasks/<taskId>.json` (or `base_sha` if pre-existing on `base_branch`) — and fails if `allowed_files`, `forbidden_touches`, `acceptance_criteria`, or `mode` were widened after `packet_origin_sha`. Because `.agents/a2a/tasks/**`, `.agents/a2a/waivers.jsonl`, and `agent-framework.config.json` are `CODEOWNERS`-protected, any branch rewrite or widening requires explicit owner PR approval.
   - **Mode 1 `claim --quick` guard:** Since the builder writes its own packet in Mode 1, both local `validate` and `validate --ci` recompute file count and `risk_floors` directly from `<base_sha>...HEAD` (excluding the task's own `.agents/a2a/**` packet/artifact files) and **reject `mode: "solo"` if `> 2` repo files changed or any `medium`/`high` risk-floor path was touched** (`.github/**`, `package.json`, `agent-framework.config.json`, `.claude/**`, `.githooks/**`, `.agents/a2a/waivers.jsonl`, `firestore.rules`, auth/billing).
4. **Canonical storage paths & shared cross-worktree claims:** Live leases are local-only cooperative concurrency bookkeeping (`claimed_by` is not cryptographic identity).

   | Artifact | Canonical Path | Committed? | Carve-Out / Protection |
   | :--- | :--- | :---: | :--- |
   | Task spec (`TaskPacket`) | `.agents/a2a/tasks/<taskId>.json` | Yes | Allowed in `packet_origin_sha` / `claim --quick`; subsequent widening forbidden; `CODEOWNERS`-protected |
   | Handoff & verdict | `.agents/a2a/artifacts/<taskId>/handoff.json`, `verdict.json` | Yes | Carved out for active `taskId` only |
   | Waivers | `.agents/a2a/waivers.jsonl` | Yes | **Always forbidden** for `builder`; `CODEOWNERS`-protected |
   | Live claim lease | `<git-common-dir>/agent-claims/<taskId>.json` | No | Shared across local worktrees (Rungs 1–2 only) |
   | Message ledger | `<git-common-dir>/agent-messages/<taskId>/<ts>-<actor>.json` | No | One file per message (zero JSONL merge conflicts) |
   | Local validation reports | `<git-common-dir>/agent-reports/<taskId>-<head_sha>.json` | No | Referenced by hash in `ReviewVerdict` |
5. **Strict formats:** `base_sha` / `head_sha` / `tree_sha` validate `/^[0-9a-f]{40}([0-9a-f]{24})?$/`.

### Core Schema Outline (`zod/v4`)
- **`AgentFrameworkConfigSchema` v2:** `schema_version: "2.0"`, `topology`, `protected_branches: string[]` (default `["main", "develop", "staging"]`), `roles: { orchestrator, builder, reviewer, releaser }`, `max_mode`, `risk_floors: { high: string[], medium: string[] }`, `checks: Record<string, { command: string; args_policy: "none" | "target_file_in_allowed"; required_in_modes: Mode[] }>`, `docs?: DocsConfigSchema`.
- **`TaskPacketSchema`:** `schema_version: "2.0"`, `task_id`, `epic_id?`, `mode`, `base_branch`, `base_sha`, `allowed_files`, `forbidden_touches`, `preseeded_context?`, `acceptance_criteria: { id, description, check_id, target_file? }[]`, `subagent_calls?`, `waiver_ref?`. (Mode 1 `claim --quick` populates defaults automatically.)
- **`LiveClaimSchema`:** `task_id`, `state`, `claimed_by`, `claimed_at`, `lease_expires_at`, `renewed_count`, `retry_count`, `max_retries`, `failure_signatures: string[]` where signature = `sha256(check_id + ":" + normalized_first_error_line)`. Same signature `>= 2` times transitions to `FAILED` (2-strike stop).
- **`HandoffArtifactSchema`:** `task_id`, `actor`, `head_sha`, `tree_sha`, `summary`, `hint_receipts?`, `open_questions?`.
- **`ValidationReportSchema` (`validate --json`):** `schema_version: "2.0"`, `task_id`, `head_sha`, `produced_by: { actor: string; role: "ci" | "reviewer" | "orchestrator" | "builder"; environment: "ci" | "local" }`, `ok`, `checks: { id, status: "passed" | "failed" | "skipped_not_configured" | "skipped_not_applicable_in_ci" | "waived", details, failure_signature? }[]`, `waivers: WaiverRecord[]`, `report_hash`.
- **`ReviewVerdictSchema`:** `task_id`, `reviewer`, `head_sha`, `validation_report_hash`, `decision: "COMPLETED" | "REVISE_REQUESTED" | "REJECTED" | "FAILED"`, `notes`. Transitioning to `COMPLETED` accepts **only** a report where `produced_by.role` is `"ci"`, `"reviewer"`, or `"orchestrator"` (never `"builder"`).
- **`WaiverRecordSchema` (`.agents/a2a/waivers.jsonl`, `CODEOWNERS`-protected):** `waiver_id`, `epic_id`, `task_id?`, `gate_name`, `reason`, `approved_by` (regex `/^human:[a-zA-Z0-9._-]+$/`), `scope`, `created_at`, `expires_at`.

### State Transition Matrix

| From | To | Permitted Actors | Guard |
| :--- | :--- | :--- | :--- |
| *(none)* | `SUBMITTED` | `orchestrator`, `human` *(or `builder` via `claim --quick` for Mode 1)* | Valid `TaskPacket` |
| `SUBMITTED` | `INPUT_REQUIRED` | `builder` | Concrete question recorded |
| `SUBMITTED` | `REJECTED` | `builder` | Concrete reason recorded |
| `SUBMITTED` | `WORKING` | `builder` | Lease acquired in `<git-common-dir>/agent-claims/` |
| `INPUT_REQUIRED` | `SUBMITTED` / `CANCELED` | `orchestrator`, `human` | Question answered or task canceled |
| `WORKING` | `READY_FOR_AUDIT` | `builder` | `HandoffArtifact` written with current `head_sha` |
| `WORKING` | `FAILED` | `builder`, `orchestrator` | Same `failure_signature` x2 or unrecoverable error |
| `READY_FOR_AUDIT` | `REVISE_REQUESTED` | `reviewer`, `orchestrator`, `human` | `retry_count < max_retries` |
| `READY_FOR_AUDIT` | `REJECTED` | `reviewer`, `orchestrator`, `human` | Scope rejection recorded in `ReviewVerdict` |
| `READY_FOR_AUDIT` | `FAILED` | `reviewer`, `orchestrator`, `human` | `retry_count >= max_retries` or unrecoverable failure recorded in `ReviewVerdict` |
| `READY_FOR_AUDIT` | `COMPLETED` | `reviewer`, `orchestrator`, `human` | Exit-0 `ValidationReport` hash from `ci`/`reviewer`/`orchestrator` (or valid human waiver) |
| `REVISE_REQUESTED` | `WORKING` | `builder` | Lease renewed |
| *any non-terminal* | `CANCELED` | `orchestrator`, `human` | Reason recorded |

---

## 5. 4-Rung Enforcement Ladder & Per-Harness Install Matrix

1. **Rung 1 — Claude Code `PreToolUse` Hook (`.claude/settings.json`):**
   - Command: `node "$CLAUDE_PROJECT_DIR/.claude/hooks/claim-guard.mjs"` (quoted for paths with spaces; normalises `\` to `/`; zero dependency on `bash`/`jq`/`sed`/`grep`).
   - Matcher: `Edit|Write|MultiEdit|NotebookEdit|Bash`.
   - **Fail-closed:** catches internal errors and exits `2` (or returns JSON `permissionDecision: "deny"`).
   - Blocks file edits without an active `WORKING` lease or outside `allowed_files`.
   - For `Bash`, blocks named authority commands for `builder`: protected-branch `git push`, `gh pr merge`, `npm publish`, `git tag`, `git push --tags`, `--no-verify`, `git config core.hooksPath`.
2. **Rung 2 — Git Hooks (`.githooks/pre-commit`, `.githooks/pre-push`):**
   - Installed via `git config --local core.hooksPath .githooks` using the existing read-only plan + `.epicscrum/sync-manifest.json` ownership hash engine. Works across **all** harnesses (Claude Code, Antigravity CLI, Codex, human CLI).
3. **Rung 3 — `agent-framework validate --ci` (Required CI Check):**
   - Verifies packet immutability against `packet_origin_sha` (two-anchor rule), `git diff --name-status -z --no-renames <base_sha>...HEAD` (+ `--cached` + `git ls-files -z --others --exclude-standard`), Mode 1 `solo` signal recomputation, waiver expiry/approver, and configured `checks`. Because `<git-common-dir>/agent-claims/` is local-only and never committed, `--ci` reports `live_claim: "skipped_not_applicable_in_ci"` rather than faking a pass.
4. **Rung 4 — Server-Side GitHub Controls:**
   - Branch rulesets (`protected_branches`: 4-branch `main`/`develop`/`staging` for apps, 2-branch trunk `main` for npm modules), `v*` tag protection, `CODEOWNERS`, `publish.yml` tag == `v${version}` + `merge-base --is-ancestor` + pinned reusable workflow ref + protected `npm-publish` environment, and public-repo Collaborators-Only settings.

| Harness | Installed Artifacts | Primary Local Guard | Verified Status |
| :--- | :--- | :--- | :--- |
| **`claude-code`** | `.mcp.json`, `CLAUDE.md` (`@AGENTS.md`), `.claude/settings.json` hook, `.githooks/*` | `PreToolUse` + Git hooks + CI | MCP discovered (pending approval); custom hook to verify in S10 |
| **`vscode`** | `.mcp.json` (shared), `.githooks/*` | Git hooks + CI | Shares `.mcp.json` |
| **`antigravity-cli`** | `.agents/mcp_config.json`, `AGENTS.md`, `.githooks/*` | Git hooks + CI | Config load verified in v1.1.x; allow rule to verify in S10 |
| **`codex`** | `.codex/config.toml` managed block, `.githooks/*` | Git hooks + CI | Config load verified in v1.1.x |
| **`gemini-cli`** *(legacy)* | `.gemini/settings.json`, `.githooks/*` | Git hooks + CI | Unverified |

`validate` flags pending MCP approval where detectable instead of reporting a bare pass.

---

## 6. Migration, 12-Scenario Fixture Suite & Real-Install Plan

- **`migrate` CLI:** Converts v1 `agent-framework.config.json` (`architect`/`verifier`/`release` → `orchestrator`/`reviewer`/`releaser`, adds default `checks` map) and legacy `.agents/DISPATCH.json` → v2 `TaskPacket`. Legacy `DISPATCH.json` triggers a clear migration hint in `validate`.
- **12-Scenario Temp-Git-Repo Fixture Suite (in `tests/`):**
  1. Missing packet → fail closed.
  2. Packet present, no claim, edits made → fail *(local Rungs 1–2 only; `--ci` emits `skipped_not_applicable_in_ci`)*.
  3. In-scope change committed on branch (`<base_sha>...HEAD`) → pass.
  4. Out-of-scope file committed on branch → **fail**.
  5. Out-of-scope staged, untracked, deleted, or renamed-into-scope → **each fails**.
  6. Packet widened after `packet_origin_sha` → fail.
  7. Expired lease or wrong `claimed_by` → fail *(local Rungs 1–2 only; cooperative bookkeeping, not cryptographic identity)*.
  8. Forged receipt (`exit_code: 0`) when real check fails, or builder-produced report cited for `COMPLETED` → fail.
  9. Unknown `check_id` or raw shell command in packet → schema/gate reject.
  10. Glob table tests (`**/`, `?`, dotfiles, Windows `\`, case sensitivity).
  11. Network CI command-inventory job confirming configured check binaries resolve (`npx @epicscrum/codesentry --version`).
  12. Valid human waiver passes & lists in `--json`; expired or agent-approved waiver fails.
- **Real-Install Validation Matrix (before `v2.0.0` tag):** Scripted scratch-repo `init` + negative tests (protected push, out-of-scope edit, self-claim) + positive end-to-end test across Claude Code (including approving `.mcp.json`, one docs tool call, and confirming whether `PreToolUse` fires on subagents), Antigravity CLI (`mcp(<server>/*)` allow rule), and Codex.
