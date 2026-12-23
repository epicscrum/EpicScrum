---
id: EPIC-EC-001
supersedes: EPIC-AF-007
title: "@epicscrum/epic-creator — Opt-In Epic, Sprint, Backlog, Lessons & Docs Lifecycle Management (v1.0.0)"
priority: P1
phase: Phase 3
status: DRAFT
target_branch: feature/epic-ec-001-initial-scaffold
base_branch: main
implementing_repo: epicscrum/epic-creator
depends_on: [EPIC-AF-006, EPIC-AF-006b]
---

# EPIC-EC-001: `@epicscrum/epic-creator` (Supersedes `EPIC-AF-007` Placement)

> **Status:** Revised Draft v2 — All `INPUT_REQUIRED` items (B1–B3, I1–I8, N1–N5) resolved; ready for final `ACCEPT` & pre-build `TaskPacket`
> **Date:** 2026-12-23
> **Implementing Repo:** `epicscrum/epic-creator` (Public, new standalone opt-in package)
> **Prerequisite Patch:** `@epicscrum/agent-framework@2.0.1` (additive `./tasks`, `./claims`, `./validate` subpath exports)
> **Companion Docs:** [`agent-framework-v2-design.md`](./agent-framework-v2-design.md) · [`EPIC-AF-006-v2-core-claims-handoff-and-gates.md`](./EPIC-AF-006-v2-core-claims-handoff-and-gates.md)

---

## 1. Packaging Decision & One-Way Architectural Boundary

**Decision:** Ship as a **standalone, opt-in package and repository: `@epicscrum/epic-creator` (`epicscrum/epic-creator`)**, CLI binary `epic-creator`, with a **required one-way peer dependency** on `@epicscrum/agent-framework`.

*(Supersedes the earlier `v2.1.0` `EPIC-AF-007` placement in `agent-framework-v2-design.md` §0.)*

### 1.1 Ownership Boundary (`agent-framework` vs. `epic-creator`)

| Concern | Owner | Notes |
| :--- | :--- | :--- |
| Task lifecycle: packet, claim, handoff, validate, verdict, waiver, hooks, scope enforcement | `@epicscrum/agent-framework` | Sole writer of task state. `epic-creator` never edits or duplicates it. |
| Planning layer: Epic, Sprint, Lesson, Defect, index, archive, GitHub Projects v2 sync | `@epicscrum/epic-creator` | Describes work above the task level. |
| Epic scope → `TaskPacket` | `epic-creator backlog compile` | The single handoff point. Emits schema-valid `TaskPacket` JSON; `agent-framework` executes everything from there. |
| Evidence that work is done | `agent-framework` artifacts | `epic-creator` reads and verifies via peer library APIs only — **never** shells out to the `agent-framework` CLI or assumes it is on `PATH`. |

### 1.2 Peer Dependency Contract (Locked — Option A: Long-Term Explicit Subpaths)

- **One-way dependency:** `epic-creator` requires `@epicscrum/agent-framework` as a peer dependency. `agent-framework` **never** depends on or mentions `epic-creator`. No "no-peer mode" is built.
- **Prerequisite patch (`agent-framework@2.0.1`):** Additive, non-breaking patch adding three subpath exports to `agent-framework/package.json`:
  - `@epicscrum/agent-framework/tasks` (`writePacket`, `isPacketCommitted`, `verdictRelPath`, `readVerdict`, etc.)
  - `@epicscrum/agent-framework/claims` (`readClaim`, `commonDir`, `claimsDir`, `readReport`, etc.)
  - `@epicscrum/agent-framework/validate` (`computeReportHash`, `verifyReportForVerdict`, etc.)
- **`epic-creator` `peerDependencies`:**
  ```json
  {
    "@epicscrum/agent-framework": ">=2.0.1 <3",
    "zod": ">=3.25.28 <5"
  }
  ```
- **Zod v4 rule:** All `epic-creator` modules **must** import `from "zod/v4"` (never bare `"zod"`) so schemas compose cleanly with `@epicscrum/agent-framework/schemas` on `zod@3.25.28` through `4.x`. Verified by CI smoke test at the lowest peer version.
- **Zero third-party runtime dependencies:** Pure Node.js built-ins (`node:fs`, `node:path`, `node:child_process`, `node:crypto`), peer dependencies above, and optional `gh` CLI calls via `execFileSync` argument arrays (never shell string interpolation).
- **Standalone config:** `epic-creator.config.json` (never modifies `agent-framework.config.json`). Optional `epic-creator init` writes its own managed block (`<!-- BEGIN @epicscrum/epic-creator ... -->`) in `AGENTS.md` using pure `upsertManagedBlock` from `@epicscrum/agent-framework/managed-block`.

---

## 2. Canonical Git-Tracked Layout (Every Repo That Opts In)

Markdown with strict YAML frontmatter is the **sole** git-tracked source of truth. No hand-edited `backlog.json`.

```text
.agents/
├── backlog-defects.md                  # Twin-file in-flight defect capture
├── lessons/
│   ├── 00-LESSONS-index.md             # Auto-generated managed-block ledger
│   └── YYYY-MM-DD-<slug>.md            # Individual lesson records (frontmatter)
└── docs/
    ├── epics/
    │   ├── 00-EPIC-index.md            # Auto-generated Sections A/B/C (managed blocks)
    │   ├── EPIC-<SCOPE>-XXX-<slug>.md  # Individual Epic specs (frontmatter + task JSON blocks)
    │   └── archive/
    │       ├── 00-EPIC-archive.md      # Condensed monthly ledger
    │       └── EPIC-*.md               # git mv for completed prior-month Epics
    └── sprints/
        └── SPRINT-YYYY-MM-<slug>.md    # Sprint plans (frontmatter)
.epicscrum/
└── backlog-cache.json                  # Derived, gitignored optimisation cache only (never authoritative)
```

### 2.1 Shared Hierarchy & Dispatch Baselines (Glossary)

To keep humans, Antigravity, Claude Code, and future collaborators aligned on **what each unit means and when to dispatch it**:

| Level | Core Question | Sizing / Baseline | Artifact & Owner | When to Dispatch |
| :--- | :--- | :--- | :--- | :--- |
| **User Journey** | *How does a user accomplish an end-to-end goal across states and edge cases?* | Multi-step path covering happy path, empty/error states, and viewports (e.g., 1st visit vs. repeat visit, offline recovery) | Scoping doc / visual mockup frames (`data-visual-id`) — **Human / Orchestrator** | Written *before* scoping UI or multi-domain Epics; drives acceptance and visual checks |
| **User Story** | *Who needs what capability, and why — testable in plain language?* | One focused outcome (*"As a `<role>`, I want `<capability>`, so that `<outcome>`"*) + binary acceptance criteria | Section/bullet inside an **Epic** — **Human / Orchestrator** | Breaks a User Journey into verifiable slices inside an Epic |
| **Sprint** | *What committed set of Epics are we delivering in this timebox?* | Timeboxed iteration (typically **1–2 weeks** or one release cycle) with a single Sprint Goal | `SPRINT-YYYY-MM-<slug>.md` — **`epic-creator`** | Planned when selecting ready `QUEUED` Epics whose `depends_on` are satisfied |
| **Epic** | *What cohesive capability or feature are we shipping?* | Delivers 1+ User Stories; ends in a binary outcome + Docs & Lessons closeout | `EPIC-<SCOPE>-XXX-<slug>.md` — **`epic-creator`** | When work spans multiple tasks/batches, adds a capability, or requires closeout/PR tracking |
| **Batch** | *Which tightly-coupled tasks ship together in one reviewable PR?* | **1 PR / 1 review cycle** grouping **2–5 cohesive subtasks** (typically ~300–800 LoC) with shared domain/gates | Single branch + PR (`TaskPacket` covering the batch) — **Orchestrator + Builder** | Default PR/dispatch unit inside an Epic — avoids "1 file = 1 PR" churn while keeping diffs auditable |
| **Task** (`TaskPacket`) | *What exact, scoped change is the Builder executing right now?* | **1–3 atomic turns**, strict `allowed_files` / `forbidden_touches`, named `check_id`s, active lease | `.agents/a2a/tasks/<taskId>.json` — **`agent-framework`** | Atomic execution & lock unit; standalone `solo` (`claim --quick`) for 1–2 low-risk files, or grouped in a **Batch** |

**Dispatch rule of thumb:**
- 1–2 low-risk files (typo, tiny bug, config tweak) → **Standalone Task (`solo`)** — no Epic needed.
- 2–5 tightly-coupled files inside an Epic → **Batch** (1 branch, 1 PR, inline unit tests for every file).
- A shippable capability delivering 1+ User Stories → **Epic**.
- A timebox of ready Epics sharing a goal → **Sprint**.
- End-to-end human flows across screens/edge cases → **User Journey** (decomposed into **User Stories**).

---

## 3. Full End-to-End Lifecycle (Derived Epic Status)

Epic completion is **derived from verified task state**, not a parallel hand-edited state machine:
- Explicit human/planning transitions: `DRAFT` → `QUEUED`, `ARCHIVED`, and explicit closeout waivers (`docs_waived_reason` / `lessons_none_reason`).
- Derived/verified transitions: `IN_PROGRESS` (packet exists/committed), `COMPLETED` (**every** ID in `task_ids` has a verifying `COMPLETED` verdict + docs/lessons closeout satisfied).

```mermaid
flowchart TD
    S0["Stage 0: Intake\n(backlog-defects.md | upstream)"]
    S1["Stage 1: Drafting\n(backlog new epic|sprint + strict frontmatter)"]
    S2["Stage 2: Compile (per task)\n(backlog compile -> TaskPacket JSON)"]
    S3["Stage 3: Start\n(agent-framework readiness+claim -> backlog start)"]
    S4["Stage 4: Run\n(scoped edits + defect/lesson capture)"]
    S5["Stage 5: Verify (per task)\n(agent-framework handoff+validate+verdict)"]
    L1["Explicit Loop A: Lessons Learned\n(.agents/lessons/ + leak-guarded promote)"]
    L2["Explicit Loop B: Docs Update Sweep\n(README, CHANGELOG, docs/Archify check)"]
    S6["Stage 6: Complete, Sync & Archive (PR-only writes)\n(backlog complete -> push|pull -> git mv archive)"]

    S0 --> S1 --> S2 --> S3 --> S4 --> S5
    S5 --> L1
    S5 --> L2
    L1 --> S6
    L2 --> S6
    S6 -->|"New Defect / Lesson"| S0
```

**Protected-branch rule:** In **both** `local` and `hub` modes, status updates (`start`, `complete`, `archive`, `pull`, `migrate-index`) modify files on a working branch for PR review — never pushed directly to protected branches (`main`, `develop`, `staging`).

**Honest limits:** `backlog complete` is a **local gate**. The binding control is the required CI check (`epic-creator backlog check --ci`) plus `CODEOWNERS` on `.agents/docs/epics/**`. `check --ci` fails any PR that moves an Epic to `COMPLETED` or `ARCHIVED` without matching evidence fields.

---

## 4. Strict Frontmatter Subset, Line Endings & Schemas

Zero external YAML dependency. `src/frontmatter.ts` parses a strict, deterministic YAML frontmatter subset delimited by `---` lines.

### 4.1 Frontmatter Parsing & Round-Trip Rules Table

| Case | Rule |
| :--- | :--- |
| **Globs & special chars** | Any value starting with `*`, `&`, `!`, `@`, `` ` ``, `%`, `\|`, or `>` **must** be quoted (e.g., `"**/auth/**"`). Unquoted values emit a line-numbered error with a quoting hint. |
| **Aliases / anchors / tags** | Reject anchors (`&`), aliases (`*`), merge keys (`<<`), multi-document markers, and arbitrary tags (`!`). |
| **Inline arrays** | Items containing `,`, `[`, `]`, or `{}` must be quoted. `[]` is the empty array and round-trips as `[]`. |
| **Block arrays** | Single-level `- item` string arrays supported. Nested objects rejected. |
| **Dates** | Keep ISO dates as strings (`YYYY-MM-DD`); never coerce to `Date` objects. |
| **Colons** | `key: "a: b"` is valid. Unquoted `a: b` inside a value is a line-numbered error. |
| **Comments** | Reject trailing ` # …` comments on value lines. Preserve full-line `#` comments verbatim. |
| **UTF-8 BOM** | Strip BOM on read; never write one. |
| **Line endings** | Normalise CRLF → LF on read; write LF only via an idempotent **write-if-changed** helper (no phantom EOL-only diffs on Windows `core.autocrlf=true`). `check` warns locally and **fails in `--ci`** if no `.gitattributes` enforces `eol=lf`. |
| **Round-trip stability** | `start`, `complete`, `pull`, and `migrate-index` **patch only the target key line(s)** and leave all other bytes (and everything after closing `---`) untouched byte for byte. |

### 4.2 Standalone `epic-creator.config.json`

```json
{
  "schema_version": "1.0",
  "mode": "local",
  "root": ".agents/docs",
  "defects_file": ".agents/backlog-defects.md",
  "lessons_dir": ".agents/lessons",
  "docs_gate": "warn",
  "lessons_gate": "warn",
  "docs_audit": {
    "code_globs": ["src/**", "cli*", "package.json"],
    "exclude_globs": ["tests/**", "**/package-lock.json", ".agents/**"],
    "doc_globs": ["README.md", "CHANGELOG.md", "docs/**", ".agents/docs/**"]
  },
  "github_project": {
    "owner": "<org-or-user>",
    "project_number": 1,
    "views": {
      "kanban": "Kanban",
      "roadmap": "Roadmap"
    }
  }
}
```
- `mode`: `"local" | "hub"`.
- `docs_gate` / `lessons_gate`: `"warn" | "strict"` (default `"warn"` locally; **`--ci` enforces `"strict"`** unless explicitly overridden in config).
- Zero local machine paths allowed in `epic-creator.config.json`. Runtime sibling paths use `--target-dir <path>` or env `EPICSCRUM_WORKSPACE_ROOT`; scratchpad exports use env `EPICSCRUM_SCRATCHPAD_DIR`.

### 4.3 Epic Frontmatter (`EpicFrontmatterSchema`) & Embedded Task Blocks

- **Required:** `id`, `title`, `priority` (`P0..P3`), `phase`, `status` (`DRAFT | QUEUED | IN_PROGRESS | READY_FOR_AUDIT | REVISE_REQUESTED | COMPLETED | ARCHIVED`), `target_branch`, `base_branch`, `depends_on: string[]`.
- **Optional (planning & packet defaults):** `implementing_repo`, `base_sha`, `mode` (`solo | dual-simple | a2a-complex`), `allowed_files: string[]`, `forbidden_touches: string[]`, `check_ids: string[]`, `sprint_id`, `start_date`, `target_date`.
- **Optional (evidence & closeout):** `task_ids: string[]`, `completed_task_ids: string[]`, `completion_ref` (merge commit SHA or PR URL), `completed_at`, `github_issue_number`, `github_project_item_id`, `docs_updated: string[]`, `docs_waived_reason` (min 20 chars), `lessons_ids: string[]`, `lessons_none_reason` (min 20 chars).
- **Per-task scope (1:many Epic → Tasks):** Inside the Epic body, each atomic subtask may declare a fenced ```` ```json epic-creator:task ```` block validated by Zod (`task_id`, `mode?`, `allowed_files`, `forbidden_touches?`, `acceptance_criteria` matching `TaskPacketSchema`). This keeps YAML frontmatter flat while giving `compile` full structured criteria.

### 4.4 Sprint (`SprintFrontmatterSchema`) & Lesson (`LessonFrontmatterSchema`)

- **Sprint required:** `id` (`SPRINT-YYYY-MM-<slug>`), `title`, `status` (`PLANNING | ACTIVE | COMPLETED`), `start_date`, `target_date`, `epics: string[]`. Optional: `goal`, `completed_at`, `notes`.
- **Lesson required:** `id` (`LESSON-YYYY-MM-DD-<slug>`), `title`, `date`, `category` (`architecture | tooling | testing | security | workflow | docs`), `severity` (`low | medium | high`), `scope` (`repo | ecosystem`), `status` (`active | promoted | archived`). Optional: `epic_id`, `task_id`, `promoted_to`, `failure_signature`.

---

## 5. Mode Semantics & Subcommand Contracts

All backlog commands use **`epic-creator backlog <subcommand>`** (plus top-level **`epic-creator init`**).

### 5.0 Mode Semantics (`local` vs. `hub` + Runtime `--target-dir`)

Committed files store **only** `owner/repo` (`implementing_repo`). Sibling paths are **never** committed.

| Context | How `epic-creator` accesses the implementing repo |
| :--- | :--- |
| **`local` mode** | Epic file, `TaskPacket`, claims, verdicts, and reports all reside in the current repo. |
| **`hub` mode + runtime `--target-dir <path>`** *(or `EPICSCRUM_WORKSPACE_ROOT`)* | Used on a developer/agent workstation with sibling repos checked out side-by-side. Reads `agent-framework.config.json`, `base_sha`, live claims, `verdict.json`, and `readReport()` directly from `--target-dir`, and writes compiled `TaskPacket` JSON straight into `<target-dir>/.agents/a2a/tasks/<taskId>.json`. |
| **`hub` mode without `--target-dir`** *(CI / remote)* | Never touches another repo's working tree. `compile` resolves `base_sha` via `gh api repos/<implementing_repo>/commits/<base_branch>` (or `--base-sha`); `start` verifies the packet commit via `gh`; `complete` verifies the implementing repo's required `validate --ci` check run status via `gh api` on the merge commit. On fetch failure, refuses (fail-closed). |

### 5.1 Subcommands

1. **`epic-creator init [--mode=local|hub]`**
   - Writes default `epic-creator.config.json` (if absent) and upserts the `@epicscrum/epic-creator` managed block in `AGENTS.md` using pure `upsertManagedBlock` + idempotent write-if-changed I/O. Warns if `.gitattributes` lacks `eol=lf`.
2. **`epic-creator backlog index [--write]`**
   - Scans `.agents/docs/epics/EPIC-*.md` (excluding `archive/`) and `.agents/lessons/*.md`.
   - Uses pure `upsertManagedBlock` with distinct keys (`@epicscrum/epic-creator:epics-a`, `:epics-b`, `:epics-c`, `@epicscrum/epic-creator:lessons`). Does **not** use `syncManagedBlockFile` (no `# Agent Instructions` heading injected).
   - Drift comparison ignores the marker line version so package version bumps never trigger false drift.
3. **`epic-creator backlog migrate-index [--write]`**
   - One-shot migration for legacy hand-edited `00-EPIC-index.md` tables into frontmatter lines on matching `EPIC-*.md` files. Preserves legacy prose outside managed blocks (or under `## Legacy Delivery Notes`) and flags unmatched rows loudly without deleting them.
4. **`epic-creator backlog check [--ci] [--json]`**
   - Validates frontmatter + embedded ```` ```json epic-creator:task ```` blocks, unique Epic IDs, unique `task_ids` across Epics, acyclic `depends_on`, invariant "no `COMPLETED` Epic depends on a non-`COMPLETED` Epic", managed-block body parity (ignoring marker version), closeout evidence on `COMPLETED`/`ARCHIVED` Epics, and warns on unarchived completed prior-month Epics.
   - `.gitattributes` `eol=lf`: **warning** locally, **error** under `--ci`.
   - `docs_gate` / `lessons_gate`: `"strict"` under `--ci` (unless explicitly overridden in config).
5. **`epic-creator backlog defect add|list|batch`**
   - Twin-file `.agents/backlog-defects.md` management (`defect batch` drafts a surgical `EPIC-VARIOUS-00X` Epic).
6. **`epic-creator backlog lesson add|list|promote`**
   - `add` / `list` manage `.agents/lessons/` and refresh `00-LESSONS-index.md`.
   - `promote <lesson-id> --target=<owner/repo> [--confirm-public] [--dry-run]`: runs the shared leak-guard (§5.2) across title, body, and any scratchpad output; **requires `--confirm-public`** for non-dry-run promotion when the source repo is private (`gh repo view --json isPrivate`). Creates the upstream issue **first** (with hidden marker `<!-- epic-creator:id=<lesson-id> -->` for idempotent retries), then patches `status: promoted` + `promoted_to`.
7. **`epic-creator backlog docs-audit <epic-id> [--target-dir=<path>] [--base=<sha>]`**
   - Computes changed files via `git diff --name-status -z --no-renames <base_sha>...HEAD` using configurable `docs_audit.code_globs`, `exclude_globs`, and `doc_globs`.
   - Small `solo` fixes under threshold (≤ 20 changed code lines, no new files) auto-resolve to `waived_with_reason: "trivial"` under `warn` (explicit `--docs-waived` required under `strict`).
   - Exit codes: `updated` / `waived_with_reason` → `0`; `missing` → `1` under `strict`, `0` with warning under `warn`. Archify/diagram reminder is advisory only.
8. **`epic-creator backlog new epic|sprint`**
   - Template-backed scaffolding with valid frontmatter and required sections.
9. **`epic-creator backlog compile <epic-id> --task=<taskId> [--target-dir=<path>] [--emit=<file>] [--base-sha=<sha>] [--allow-open-deps]`**
   - Compiles **one** task per call (1:many Epic → Tasks) from the matching ```` ```json epic-creator:task ```` block (or Epic-level `mode`/`allowed_files`/`forbidden_touches`/`check_ids` defaults).
   - Validates `check_ids` against the target repo's `agent-framework.config.json` (when `--target-dir` or local mode).
   - Writes via `writePacket` (`@epicscrum/agent-framework/tasks`) or to `--emit <file>`. Refuses to overwrite an already-committed packet.
   - Note: packet commit must be the first commit on the task branch so `findPacketOrigin` accepts it cleanly.
10. **`epic-creator backlog start <epic-id> [--target-dir=<path>]`**
    - Local or `--target-dir`: verifies `isPacketCommitted` is true and an active `WORKING` lease exists (`readClaim`).
    - Hub without `--target-dir`: confirms packet commit exists in `implementing_repo` via `gh`.
    - Patches `status: IN_PROGRESS` on a working branch and updates `00-EPIC-index.md`.
11. **`epic-creator backlog complete <epic-id> [--target-dir=<path>] [--report-file=<path>] [--docs-waived="<min 20 chars>"] [--lessons-none="<min 20 chars>"]`**
    - **No `--task` flag:** verifies **every** ID in `task_ids` before marking the Epic `COMPLETED`.
    - **Binary Completion Authority (evidence lookup order — refuses if none verifies):**
      1. `--report-file <path>` (e.g., downloaded CI artifact), or
      2. Local / `--target-dir` store via `readReport(repoDir, taskId, verdict.head_sha)`.
      - Calls `verifyReportForVerdict(report, verdict.validation_report_hash, verdict.head_sha)` from `@epicscrum/agent-framework/validate` (checks hash integrity, `ok: true`, role in `{ci, reviewer, orchestrator}`, `head_sha` match).
      - Checks that `verdict.head_sha` is an ancestor of the completed commit and that commits between them touch only `ownFileGlobs(taskId)`.
      - **Hub without `--target-dir` / report:** requires the implementing repo's required `validate --ci` check run to be `success` on the merge commit via `gh api`. On fetch failure, refuses.
      - **No path ever marks an Epic `COMPLETED` from a bare `verdict.json` alone.**
    - **Verified closeout:** verifies `docs_updated` paths actually appear in the diff (or `docs_waived_reason` ≥ 20 chars) and each `lessons_ids` resolves to a lesson file whose `epic_id` matches (or `lessons_none_reason` ≥ 20 chars).
    - Records `completed_task_ids`, `completion_ref`, `completed_at`, `status: COMPLETED` via line-patching and refreshes `00-EPIC-index.md`.
12. **`epic-creator backlog archive [--before=YYYY-MM] [--dry-run]`**
    - Requires a clean git index; refuses when `core.autocrlf=true` and `.gitattributes` is missing.
    - `git mv` only `COMPLETED` Epics prior to `YYYY-MM-01` into `archive/`, appends condensed ledger rows to `archive/00-EPIC-archive.md`, and refreshes `00-EPIC-index.md`.
13. **`epic-creator backlog push|pull [--dry-run] [--ci-skip-remote] [--reconcile]`**
    - Uses hidden body marker `<!-- epic-creator:id=<epic-id> -->` for idempotent issue lookup (cache is optimisation only, safe on fresh clones/CI).
    - Uses GraphQL cursors (or explicit limit + truncation error) so >30 items never silently truncate.
    - Error contract: `gh` missing/unauthenticated → exit `2`; network failure → non-zero with zero partial local writes; `--dry-run` performs zero mutations; CI without token exits `0` **only** under explicit `--ci-skip-remote`.
    - Mutation order: remote first, then local state.
    - **Detective Done revert:** Projects v2 cannot block manual card drags; `push` (and optional scheduled `push --reconcile`) flags drift and reverts `Done` cards lacking verified local `COMPLETED`. `pull` never imports `COMPLETED` from GitHub.
14. **`epic-creator backlog upstream --pkg=<name> --from=<epic-id> --title="..." [--body="..."] [--confirm-public] [--dry-run]`**
    - Runs shared leak-guard (§5.2) across title, body, and scratchpad output. Requires `--confirm-public` if source repo is private.
    - Files upstream issue via `gh` with hidden idempotency marker; optionally writes `$EPICSCRUM_SCRATCHPAD_DIR/<pkg>/findings/` record when set.

### 5.2 Shared Leak-Guard (`src/leak-guard.ts`)

Scans title, body, and any exported scratchpad text for:
- Windows drive paths (`[A-Za-z]:[\\/]` including `C:/Users/...`) and UNC paths (`\\\\host\\share`)
- Unix/macOS home and mount paths (`/Users/`, `/home/`, `~/`, `/mnt/[a-z]/`, `file://`)
- Internal/local URLs (`localhost`, `127.0.0.1`, RFC1918 ranges)
- Secret/token shapes (`ghp_`, `github_pat_`, `sk-`, `AKIA`, `-----BEGIN`)
- Email addresses
- Optional runtime denylist via env `EPICSCRUM_PRIVATE_TERMS` (comma-separated, never committed)

---

## 6. Atomic Subtask Breakdown (Inline Tests per Subtask)

- **Prerequisite (`epicscrum/agent-framework` `v2.0.1`):** Additive subpath exports `./tasks`, `./claims`, `./validate` + smoke test + OIDC tag publish.
- **S0:** Package scaffold (`package.json` with `peerDependencies`, `zod/v4` imports, dual ESM/CJS `tsconfig*.json`, `scripts/smoke.mjs` testing floor `zod@3.25.28` + `agent-framework@2.0.1`, `.github/workflows/ci.yml` + guarded `publish.yml`, `CODEOWNERS`, `.gitattributes` `* text=auto eol=lf`, `agent-framework.config.json`).
- **S1:** `src/frontmatter.ts` + tests — strict YAML subset parser, LF-only write-if-changed helper, line-patcher, all §4.1 edge cases.
- **S2:** `src/schemas.ts` + tests — Zod v4 schemas (`Epic`, `Sprint`, `Lesson`, `Defect`, `TaskBlock`, `EpicCreatorConfig`) importing `zod/v4` and `@epicscrum/agent-framework/schemas`.
- **S3a:** `src/index-gen.ts` + tests — `index --write`, `check` (version-agnostic managed-block drift check, `.gitattributes` rule, dependency invariants).
- **S3b:** `src/migrate-index.ts` + tests — legacy `00-EPIC-index.md` table migration preserving prose and flagging unmatched rows.
- **S4:** `src/templates.ts` & `src/defects.ts` + tests — `new epic|sprint` and Twin-File `defect add|list|batch`.
- **S5a:** `src/lessons.ts` (without `promote`) & `src/docs-audit.ts` + tests — lesson `add`/`list`, configurable `docs_audit` globs, `solo` auto-waive, exit codes.
- **S5b:** `src/leak-guard.ts` & `src/github.ts` + tests — shared leak-guard, `gh` CLI wrapper (`execFileSync` arrays, mocked tests), error/exit contract, marker idempotency, pagination.
- **S5c:** `promote`, `upstream`, `push`, `pull` + tests — remote-first mutation order, `--confirm-public`, `--ci-skip-remote`, detective `Done` revert.
- **S6a:** `src/compile.ts` & `src/start.ts` + tests — 1:many `compile` (`--target-dir` & `--emit` & `gh` `base_sha`), `start` (`isPacketCommitted` + `readClaim` / `gh`).
- **S6b:** `src/complete.ts` + tests — derived Epic completion, `verifyReportForVerdict`, ancestry check, hub `gh` check-run path, verified docs/lessons closeout.
- **S6c:** `src/archive.ts` + tests — clean-index + `.gitattributes` check, `git mv` archival, `00-EPIC-archive.md`.
- **S7:** `src/cli.ts` & `src/index.ts` — thin CLI wiring (`init` + `backlog <sub>`) calling pure `run*` exports.
- **S8:** Cross-mode integration fixture tests (`local`, `hub` + `--target-dir`, `hub` + mocked `gh`), `README.md`, `CHANGELOG.md`, ESM/CJS smoke verification.

---

## 7. Explicit Out of Scope (Deferred)

- `EPIC-E2E-002`: Visual manifest `data-visual-id` Playwright capture & `VisualJudge` plugin (`v2.2.0`).
- `EPIC-AF-008`: Mode 5 Swarm runner & native harness quota telemetry (`v2.2.0`).
- Automatic rewriting of consumer repos (consumers adopt via `epic-creator backlog migrate-index` once `@epicscrum/epic-creator@1.0.0` ships).

---

## 8. Public-Repo Hygiene Check

- Zero private app names, staging URLs, waivers, or local machine paths appear in this specification or in the planned `src/**` implementation.
- `EPICSCRUM_WORKSPACE_ROOT`, `EPICSCRUM_SCRATCHPAD_DIR`, and `EPICSCRUM_PRIVATE_TERMS` are strictly opt-in runtime environment variables, never hardcoded in code or config.
