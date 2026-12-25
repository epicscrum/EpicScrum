# EpicScrum — Ecosystem Governance, Templates & Release-to-PR Automation

Central governance, architecture blueprints, hub backlog, standardized `ecosystem:sync` tooling, New Module Template, and reusable GitHub Actions workflows for the **`epicscrum`** organization.

---

## Published `@epicscrum/*` Modules

> Full package/repo catalog (including scaffolded and private-hybrid entries) and install guidance: [`docs/package-selection-guide.md`](docs/package-selection-guide.md) · [`docs/ecosystem-catalog.json`](docs/ecosystem-catalog.json).

| Package | Repository | Purpose |
| :--- | :--- | :--- |
| `@epicscrum/agent-framework` | [epicscrum/agent-framework](https://github.com/epicscrum/agent-framework) | Universal workflow kernel (`v2.0.1`): topologies, claims/handoffs, hooks, docs MCP & binary loop validator |
| `@epicscrum/epic-creator` | [epicscrum/epic-creator](https://github.com/epicscrum/epic-creator) | Opt-in Epic, Sprint, Backlog, Lessons & Docs lifecycle CLI (`v1.0.1`, requires `agent-framework >=2.0.1 <3`) |
| `@epicscrum/address-input` | [epicscrum/address-input](https://github.com/epicscrum/address-input) | Essentials-only Google Places (New) adapter, SA/international normaliser & Zod contracts |
| `@epicscrum/e2e-harness` | [epicscrum/e2e-harness](https://github.com/epicscrum/e2e-harness) | 3-tier Playwright E2E selector, Pools + Lanes sandbox harness & CI templates |
| `@epicscrum/codesentry` | [epicscrum/codesentry](https://github.com/epicscrum/codesentry) | Managed-Block governance, 9 Quality Pillars & static-analysis / security rules |
| `@epicscrum/document-capture` | [epicscrum/document-capture](https://github.com/epicscrum/document-capture) | Client-side HEIC normalisation, staged capture queue & SHA-256 fingerprinting |
| `@epicscrum/omnivision-document-scanner` | `epicscrum/OmniVision-AI` *(Private)* | Stateless document scanner widget & typed client for OmniVision-AI |
| `@epicscrum/sa-utils` | [epicscrum/sa-utils](https://github.com/epicscrum/sa-utils) | SA dates (`DD MMM YYYY`), ZAR currency, SARS VAT201 calendar, E.164 phones, `stripUndefinedDeep` |
| `@epicscrum/firebase-tenancy` | [epicscrum/firebase-tenancy](https://github.com/epicscrum/firebase-tenancy) | Multi-tenant RBAC, tenant-isolation assertions, Firestore rate limiter, Turnstile & MX guard |
| `@epicscrum/wizard-kit` | [epicscrum/wizard-kit](https://github.com/epicscrum/wizard-kit) | Multi-step wizard contracts, Red/Grey/Green field-wash state machine & `focusFirstInvalid` |
| `@epicscrum/document-engine` | [epicscrum/document-engine](https://github.com/epicscrum/document-engine) | PDF filename builders, browser element print helper & `@react-pdf/renderer` header identity |
| `@epicscrum/email-kit` | [epicscrum/email-kit](https://github.com/epicscrum/email-kit) | Outlook/Gmail-safe React email shell components & server HTML renderer |
| `@epicscrum/offline-sync` | [epicscrum/offline-sync](https://github.com/epicscrum/offline-sync) | Network-quality upload gate, GPS pin capture & Service Worker Background Sync wake-up |
| `@epicscrum/scan-bridge` | [epicscrum/scan-bridge](https://github.com/epicscrum/scan-bridge) | Hardware-capture bridge adapters — **status: scaffolded / unpublished** |

---

## Epic, Sprint & Backlog Lifecycle (`@epicscrum/epic-creator` + `@epicscrum/agent-framework`)

`@epicscrum/agent-framework` is installed in **every** repo as the universal task-execution kernel. `@epicscrum/epic-creator` is **opt-in** — installed here in `EpicScrum` (`mode: "hub"`, tracking all component repos via `implementing_repo`) and in app repos that maintain their own backlog (`mode: "local"`).

### 1. Shared Hierarchy & Dispatch Baselines

| Level | Core Question | Sizing / Baseline | Artifact & Owner |
| :--- | :--- | :--- | :--- |
| **User Journey** | *How does a user accomplish an end-to-end goal across states and edge cases?* | Multi-step path covering happy path, empty/error states & viewports | Scoping doc / visual mockup frames — **Human / Orchestrator** |
| **User Story** | *Who needs what capability, and why — testable in plain language?* | *"As a `<role>`, I want `<capability>`, so that `<outcome>`"* + binary criteria | Section inside an **Epic** — **Human / Orchestrator** |
| **Sprint** | *What committed set of Epics are we delivering in this timebox?* | Timeboxed iteration (typically **1–2 weeks** or one release cycle) with one goal | `.agents/docs/sprints/SPRINT-YYYY-MM-<slug>.md` — **`epic-creator`** |
| **Epic** | *What cohesive capability or feature are we shipping?* | Delivers 1+ User Stories + Docs & Lessons closeout | `.agents/docs/epics/EPIC-<SCOPE>-XXX-<slug>.md` — **`epic-creator`** |
| **Batch** | *Which tightly-coupled tasks ship together in one reviewable PR?* | **1 PR / 1 review cycle** grouping **2–5 cohesive subtasks** (~300–800 LoC) | Single branch + PR (`TaskPacket` covering the batch) — **Orchestrator + Builder** |
| **Task** (`TaskPacket`) | *What exact, scoped change is the Builder executing right now?* | **1–3 atomic turns**, strict `allowed_files`, named `check_id`s, active lease | `.agents/a2a/tasks/<taskId>.json` — **`agent-framework`** |

**Rule of thumb:**
- 1–2 low-risk files (typo, tiny bug, config tweak) → **Standalone Task (`solo`)** via `agent-framework claim --quick`. No Epic needed.
- 2–5 tightly-coupled files inside an Epic → **Batch** (1 branch, 1 PR, inline unit tests for every file).
- Shippable capability delivering 1+ User Stories → **Epic**.
- Timebox of ready Epics sharing a goal → **Sprint**.

### 2. End-to-End Execution Sequence

1. **Plan & Define User Journeys:** Write the end-to-end journey (happy path, empty/error states, responsive viewports) before opening code.
2. **Pre-Code Visual Mockup & PO Sign-Off Gate *(UI / new pages / layout changes)*:**
   - Author a standalone HTML mockup (`.agents/docs/mockups/EPIC-<SCOPE>-XXX-mockup.html`) and/or a **Stitch board** covering every required state and viewport (e.g., 1st visit vs. repeat visit, empty/error states, desktop `1440×900` and mobile `390×844`).
   - Annotate each required frame with `data-visual-id` (route, viewport, storage state, fixture seed, required elements) so **no state is silently skipped**.
   - **PO signs off before `compile` / code dispatch.** *(Planned `EPIC-E2E-002` will automate 1:1 Playwright capture + calibrated `VisualJudge` verification against these frames.)*
3. **Draft Epics with User Stories:** Run `epic-creator backlog new epic <id> --title="..."` to scaffold strict YAML frontmatter + sections (*Objective & User Stories*, *Blast Radius*, *Atomic Subtasks*, *Closeout Loops*, *Binary Validation Gates*). Express per-task scope in fenced ```` ```json epic-creator:task ```` blocks.
4. **Collect Epics into Sprints:** Run `epic-creator backlog new sprint <YYYY-MM-slug> --epics=...` with ready `QUEUED` Epics whose `depends_on` are `COMPLETED`.
5. **Compile & Hand Off to `agent-framework`:**
   - `epic-creator backlog compile <epic-id> --task=<taskId> [--target-dir <path>]` emits a schema-valid `TaskPacket` into the implementing repo (never shells out to the `agent-framework` CLI).
   - Commit the `TaskPacket` as the first commit on the task branch.
   - `agent-framework readiness <taskId> --accept | --ask="..."` (1-turn readiness check).
   - `agent-framework claim <taskId>` (acquires lease in `<git-common-dir>/agent-claims/`).
   - `epic-creator backlog start <epic-id> [--target-dir <path>]` (marks Epic `IN_PROGRESS` only after the packet is committed & claimed).
   - Builder implements strictly inside `allowed_files` with inline unit tests.
   - `agent-framework handoff <taskId> --summary="..."`.
   - Reviewer runs `agent-framework validate --task=<taskId> --role=reviewer --json` → `agent-framework verdict <taskId> --decision=COMPLETED --report=<file>`.
6. **Closeout Loops (Mandatory Before Completion):**
   - **Lessons Learned (`.agents/lessons/`):** Capture reusable insights via `epic-creator backlog lesson add ...` (or provide explicit `lessons_none_reason` ≥ 20 chars). Promote ecosystem-wide lessons with `lesson promote <id> --target=<owner/repo> [--confirm-public]`.
   - **Documentation Updates (`docs-audit`):** Run `epic-creator backlog docs-audit <epic-id>` checking `README.md`, `CHANGELOG.md`, `docs/**`, and advisory Archify/diagram updates on new modules (or provide explicit `docs_waived_reason` ≥ 20 chars). Small `solo` fixes auto-waive under `warn`; `--ci` enforces `strict`.
7. **Binary Completion Authority:**
   - `epic-creator backlog complete <epic-id> [--target-dir <path>] [--report-file <path>]` verifies **every** ID in `task_ids` via `verifyReportForVerdict` + commit ancestry (or the implementing repo's required `validate --ci` check run in hub CI mode).
   - Never marks an Epic `COMPLETED` from a bare `verdict.json`, a builder-produced report, or a manual GitHub Projects drag.

### 3. Backlog Grooming & GitHub Projects v2 Sync

- **Markdown frontmatter is the sole git-tracked source of truth** (no hand-edited `backlog.json`).
- `epic-creator backlog index --write` regenerates `00-EPIC-index.md` (Sections A/B/C) and `00-LESSONS-index.md` inside version-agnostic managed marker blocks.
- `epic-creator backlog check [--ci]` validates frontmatter, unique IDs, cross-epic `task_id` uniqueness, acyclic `depends_on`, `COMPLETED`-depends-on invariants, managed-block parity, closeout evidence, and `.gitattributes` `eol=lf`.
- `epic-creator backlog migrate-index --write` imports legacy hand-edited `00-EPIC-index.md` tables without losing prose.
- `epic-creator backlog push|pull [--dry-run] [--reconcile] [--ci-skip-remote]` syncs idempotently with GitHub Projects v2 using hidden body markers (`<!-- epic-creator:id=... -->`). `pull` imports grooming edits only (never `COMPLETED`); `push --reconcile` detects and reverts unauthorized `Done` cards lacking verified local `COMPLETED`.

### 4. Defects & `EPIC-VARIOUS-00X` (Twin-File Pattern)

To prevent scope creep during active Epics:
1. **In-flight discovery (`.agents/backlog-defects.md`):** Append non-blocking bugs, drift, or polish items immediately via `epic-creator backlog defect add --title="..." --area="..."`. Never fix unrelated defects inside an active functional Epic.
2. **Batching (`EPIC-VARIOUS-00X`):** Periodically batch open items via `epic-creator backlog defect batch --id=EPIC-VARIOUS-00X --defects=DEF-001,DEF-002` into a surgical Epic (narrow `allowed_files`, minimal non-architectural edits).
3. **Cross-repo package defects:** File upstream issues via `epic-creator backlog upstream --pkg=<name> --from=<epic-id> --title="..." [--confirm-public]` (runs `leak-guard` first) instead of monkey-patching shared packages inside apps.

### 5. Monthly `git mv` Archival (Not On Completion)

Completed Epics are archived **monthly**, not immediately on completion:
- **Section A** of `00-EPIC-index.md` keeps **all Epics completed in the current month** so the team retains immediate visibility of recent work.
- During the first sprint sweep of each new month, run `epic-creator backlog archive --before=YYYY-MM`:
  - Requires a clean git index and `.gitattributes` enforcing `eol=lf`.
  - Relocates prior-month `COMPLETED` Epics into `.agents/docs/epics/archive/` via `git mv` (preserving full git history and canonical specs).
  - Appends condensed ledger rows to `.agents/docs/epics/archive/00-EPIC-archive.md` and refreshes `00-EPIC-index.md`.
- **Sections B (In-Progress) and C (Upcoming) are never archived**, regardless of age.

### 6. Hub vs. Local Mode, Hygiene & Release Authority

- **Hub vs. Local Mode:** Committed configs store only `owner/repo` (`implementing_repo`). On a local workstation, pass `--target-dir <path>` (or set `EPICSCRUM_WORKSPACE_ROOT`) so `EpicScrum` can read/write sibling repos directly; in CI without sibling checkouts, `epic-creator` falls back to `gh` API check runs.
- **Public-Repo Hygiene:** Zero private app names, emails, staging URLs, or local machine paths in public repos (`src/leak-guard.ts` enforces this on `promote` and `upstream`, plus `--confirm-public` for private source repos).
- **Line Endings:** Every repo carries `.gitattributes` with `* text=auto eol=lf` (`backlog check --ci` fails if missing).
- **Protected Branches & Release Authority:** All status edits go through PR branches (`protect-main` active). Only humans tag releases (`v*`), approve waivers (`.agents/a2a/waivers.jsonl`), or merge to protected branches.

---

## Architecture, Design & Specifications

- [Suite Design Constitution (`DESIGN.md`)](design-system/DESIGN.md)
- [`EPIC-DES-001`: Google Stitch Suite Design Workflow](design-system/EPIC-DES-001-google-stitch-workflow.md)
- [`EPIC-DES-002`: `@epicscrum/design-canon` Source-of-Truth Package](design-system/EPIC-DES-002-design-canon-package.md)
- [Ecosystem Architecture Blueprint](app_module_%20development/ecosystem-architecture-blueprint.md)
- [Functional Scoping: Apps & Modules](app_module_%20development/functional-scoping-apps-and-modules.md)
- [Agent Framework v2 Design](app_module_%20development/agent-framework-v2-design.md)
- [`EPIC-EC-001` (`@epicscrum/epic-creator`) Spec](app_module_%20development/EPIC-AF-007-epic-sprint-and-backlog-management.md)
- [Playwright & Vitest Testing Spec](app_module_%20development/testing-playwright-spec.md)
- [Phase 4 Two-Layer Security Gate Spec](app_module_%20development/phase4-security-gate-spec.md)
- [Hardware Capture Spec](app_module_%20development/hardware-capture-specification.md)
- [Modules Roadmap & Backlog](app_module_%20development/roadmaps/modules-roadmap-and-backlog.md)
- [Apps Roadmap & Backlog](app_module_%20development/roadmaps/apps-roadmap-and-backlog.md)

---

## Keeping Apps Up To Date (`ecosystem:sync` + Release-to-PR)

1. Copy `templates/scripts/sync-ecosystem-packages.mjs` into your app's `scripts/` folder and add `"ecosystem:sync": "node scripts/sync-ecosystem-packages.mjs"` to `package.json`.
2. Add a consumer workflow calling `epicscrum/EpicScrum/.github/workflows/reusable-ecosystem-sync-pr.yml@main` on `repository_dispatch` (`types: [epicscrum-package-release]`) or schedule.
3. Every bump is gated on `*-contract.test.ts`, `tsc --noEmit`, and `vitest run`—if any gate fails, `package.json` is automatically restored.
