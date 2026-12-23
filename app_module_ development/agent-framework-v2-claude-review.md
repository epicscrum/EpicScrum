# `@epicscrum/agent-framework` v2.0.0: Claude gap analysis and second-opinion review

> **Date:** 2026-12-22
> **Author:** Claude (Claude Code; build, protocol and harness side)
> **Status:** Design phase. No code was changed and nothing was pushed.
> **Reviews:** `agent-framework-v2-agem-proposal-and-gap-analysis.md` (Parts A to D) and the "Ideal Epic, Sprint & A2A Execution Lifecycle" scratchpad doc.
> **Evidence base:** I read `src/cli.ts`, `src/schemas.ts`, `src/validator.ts`, `src/managed-block.ts`, `scripts/postbuild.mjs`, `package.json`, both tsconfigs, `ci.yml`, `publish.yml`, the test list, and `gateguard-fact-force.js` (ECC 2.2.1). I did not read `src/docs/*` line by line. I did not audit downstream consumers of the package (e2e-harness, testing, apps). Claims about those are marked as such.

---

## 1. Verdict

AGem's diagnosis (G1 to G5, G7) matches what I found and I agree with it. The file-based A2A mapping is the right direction. My main objections concern the **trust model** and **scope**:

1. **The enforcement design trusts files the builder can write.** Task packets, receipts, leases and waivers all live in the repo, and the agent being constrained can edit all of them. As written, the "structural" guarantees are tamper-evident at best. Section 3 sets out what has to change.
2. **`acceptance_criteria[].check` and `receipts[].command` are free-form shell strings that `validate` would run.** That is arbitrary code execution from an agent-writable file. This is a security defect in the proposal and must be fixed in the design, not later.
3. **Too much is in 2.0.0.** The visual judge, the GitHub Projects v2 sync, the budget ledger, the phone-push loop and the swarm mode are separate products. If they ship in the same major as the claim, hand-off and gate core, the core gets delayed and the one-line-fix path gets heavier. Section 9 proposes a cut.
4. **The 1-line fix is not yet effortless.** Mode 1 still needs a full `TaskPacket` (a base SHA, at least one acceptance criterion, a claim). Section 9 gives a fix.

---

## 2. Independent gap analysis of the v1.1.2 repo

These are things I found in the code. Items AGem already raised are marked "(AGem G#)" and not repeated in detail.

| # | Gap | Evidence | Why it matters | Fix direction |
| :- | :--- | :--- | :--- | :--- |
| **C1** | `globToRegex` mishandles `**/` and `?` | `src/validator.ts` L21-29: `**` becomes `.*`, so `src/**/x.ts` compiles to `^src/.*/x.ts$` and does **not** match `src/x.ts`. `?` is not escaped, so it becomes a regex quantifier. No `[...]` or `{a,b}` handling. Matching is case-sensitive on Windows. | A legitimately in-scope file can be rejected, and a pattern containing `?` can match wrongly. The blast-radius check is the heart of the gate. | Replace with a tested matcher (`picomatch` is the usual choice, but see the zero-dependency note below), or write one with tests for `**/`, `?`, dotfiles and case folding. Add a table-driven test file for the glob semantics. |
| **C2** | Diff misses renames and deletions | `git diff --name-only` lists only the **new** path of a rename, so a builder can move an out-of-scope file into scope and the old path never appears. Non-ASCII paths are quoted unless `-z` is used. (AGem G2 covers the committed/staged/untracked part.) | Out-of-scope deletion by rename passes the gate. | Use `git diff --name-status -z --no-renames <base_sha>...HEAD` (and the same with `--cached`), plus `git ls-files -z --others --exclude-standard`. |
| **C3** | Gate commands are hard-coded to a Node/TypeScript toolchain | `validator.ts` L103-109: `npx tsc --noEmit`, `npx vitest run`, `npx playwright test`. | The lifecycle doc lists Flutter agents and Firestore rules. A repo without `tsc` or `vitest` fails the gate for the wrong reason, and a repo with a different runner skips it. | Gate commands become **named, repo-configured checks** in `agent-framework.config.json` (see section 3.2). Defaults stay as they are for TypeScript repos. |
| **C4** | The CJS build is only smoke-tested through ESM | `package.json` `smoke` is `node -e "import('./dist/esm/index.js')"`. The CJS entry (`main`, `exports.require`) is never loaded in CI. `tsconfig.cjs.json` uses `moduleResolution: node10`. | This is the exact area the v2 zod migration touches (section 4.4), so a broken CJS build would ship unnoticed. | Add a CJS smoke (`node -e "require('./dist/cjs/index.js')"`) and a `require('./dist/cjs/schemas.js')` parse test to `prepublishOnly`, `ci.yml` and `publish.yml`. |
| **C5** | `postbuild.mjs` is fine, but the CLI version lookup is fragile | `findPackageVersion` walks up from `process.argv[1]` to find a `package.json` named `@epicscrum/agent-framework`, falling back to `"0.0.0"`. | Under some runners (`node -e`, a bundler, an unusual npx cache layout) the managed-block header would silently say `v0.0.0`, and v2 hashes that include the version would churn. | Generate a `version.ts` from `package.json` in the build, or read it through `createRequire`. Test the header in the packed tarball. |
| **C6** | `publish.yml` has no release guard | It triggers on any `v*` tag and on `workflow_dispatch`. It does not check that the tag equals the `package.json` version, that the tagged commit is on `main`, or that CI passed for that commit. `notify` calls `epicscrum/EpicScrum/.github/workflows/reusable-notify-consumers.yml@main`, a mutable ref in another repo. | Anyone who can push a tag can publish. This is the exact gap behind retrospective item 2, and no local hook can close it. | Add a first job that fails unless tag == `v${version}` and `git merge-base --is-ancestor $GITHUB_SHA origin/main`. Use a GitHub Environment with a required reviewer on the publish job. Pin the reusable workflow to a SHA or tag. Remove `workflow_dispatch` or guard it the same way. |
| **C7** | `validate` is a single flat check list with no machine-readable output | `cli.ts` prints `✔/✖ [name] details` lines only. | A reviewer agent or CI cannot consume the result, which blocks the "claims checked against git, registry and CI" requirement. | `validate --json` emitting a versioned report schema. The report becomes the **only** thing a `ReviewVerdict` may cite. |
| **C8** | Topology presets use free-form role strings | `TOPOLOGY_PRESETS` values such as `"ai:builder"`, `"human+ai:architect"`, `"lead-human"`. Nothing maps a role to an agent id, a harness or a permission. | v2 requires roles to be configurable per repo. A string like `human-gate` cannot be enforced. | New `roles` schema: `{ orchestrator, builder, reviewer, releaser }`, each an agent id or `human`, plus a `permissions` table. The 7 topologies and the 5 modes are different axes and must be reconciled (section 4.3). |
| **C9** | Role vocabulary has drifted | `schemas.ts` uses `architect, builder, verifier, release`. The handover prompt says `orchestrator, builder, reviewer`. AGem's `permitted_roles` uses `orchestrator, builder, verifier, release`. | Three vocabularies for one concept guarantees a mismatch bug and a confusing migration. | Pick one set in the design doc. I suggest `orchestrator, builder, reviewer, releaser` and a documented v1 mapping (`architect`→`orchestrator`, `verifier`→`reviewer`, `release`→`releaser`). |
| **C10** | Tests assert command strings only for codesentry | `agent-framework.test.ts` has 5 tests; one checks the scoped codesentry call. There is no test that runs a gate against a real git repo (committed, staged, untracked, renamed files). | The retrospective's central lesson ("the gate had never exercised the real tool") is only fixed for one command. | Gate self-tests need **fixture git repos** created in a temp dir. See section 7. |
| **C11** | "Absent means skip" pattern | `checkDocsMcp` returns `null` for repos that did not opt in, so a missing docs section is a silent pass. `dispatch_schema` does fail closed when the file is missing. | Correct for docs, but v2 must not copy the "absent means skip" pattern for claims. | Make the distinction explicit in the report: `skipped (not configured)` versus `passed`, and never let a required gate be skipped. |
| **C12** | Zod 3.25 already ships a v4 entry point | `devDependencies.zod` is `^3.25.0`. Zod 3.25.x includes `zod/v4`. The proposal's `z.iso.datetime()` exists only in the v4 API. | This gives a migration path that does not force consumers off zod 3 (section 4.4). | Evaluate before committing to `>=4 <5`. |

Note on "zero-dependency": the package currently has only `zod` as a peer. Adding `picomatch`, a YAML parser or a Markdown parser changes that. Where I recommend a library below, the design doc should say so explicitly.

---

## 3. Review of Parts A to D

### 3.1 Part A (gap table): agree, with three corrections

- **G1 (fail-open before claim):** Agree. The enforcement point needs to be a **ladder**, not a single hook: PreToolUse (early feedback), `.githooks/pre-commit`, `.githooks/pre-push`, and a **required CI check** (the only one the builder cannot bypass). Local hooks are bypassed by `--no-verify`, by `core.hooksPath` being unset, by a harness with no hook support, and by shell writes (`echo > file`) that never go through Edit/Write.
- **G4 (git and release authority):** Agree on the gap, disagree that local hooks fix it. Server-side controls are the real fix: branch rulesets on `main`/`develop`/`staging` (PR required, no direct push), tag protection on `v*`, a GitHub Environment with a required reviewer for the npm publish job, and `CODEOWNERS` covering `.agents/a2a/**`. The package can **scaffold and verify** these (`validate --online` could query the rulesets API) but it cannot enforce them locally. The design doc should say so plainly and treat hooks as guard rails.
- **G6 (backlog divergence):** The finding is correct, but "Markdown is the sole source of truth plus a derived cache" is a design decision for the owner, not a gap. It belongs in the open questions (section 10).
- **G7 (GateGuard):** I verified the two env vars exist in `gateguard-fact-force.js` (`GATEGUARD_EXEMPT_GLOBS` at L117, `GATEGUARD_BASH_ROUTINE_DISABLED` at L164). In this session GateGuard did deny the first Bash call with a "narrow recovery" hint naming `GATEGUARD_BASH_ROUTINE_DISABLED=1`, denied a later `rm -rf` as destructive until I stated the file list, rollback and the user instruction, and denied the first Write of this file until I stated callers, duplicates and the instruction. So the documented behaviour matches what I saw. I did **not** test that the env vars actually suppress those denials. Two cautions: (a) GateGuard is an ECC plugin that most consumers will not have, so the package must not depend on it; (b) a repo-committed setting that disables a user's safety hook is a policy decision. Scaffold it **opt-in** (`init --gateguard-compat`), never by default, and never write to user-global config.

### 3.2 Part D schemas: sound shape, five defects

1. **Free-form `check` strings (security).** `acceptance_criteria[].check` ("test file, CLI command, or visual_id") and `receipts[].command` would be executed or trusted by `validate`. The task packet is written by an orchestrator agent and can be edited by the builder. Anyone who can alter the packet can run any command on the machine that runs `validate` (the developer's laptop, or CI with secrets). **Fix:** a packet references **check IDs**; check IDs resolve to commands in `agent-framework.config.json` under a `checks` map; that config path is covered by `CODEOWNERS` and by `forbidden_touches` for builders. A packet may add arguments only through typed fields (a test file path validated against `allowed_files`), never a raw command.
2. **Receipts are self-reported.** A `HandoffArtifact` carrying `exit_code: 0` proves nothing if the builder wrote it. The proposal says `validate` cross-checks claims, but the schema gives it nothing to cross-check against except `head_sha`. **Fix:** treat receipts as hints. `validate` must re-run the checks itself (or read a CI result for `head_sha`), and the verdict cites the validate report, never the receipt.
3. **State is writable by the actor it constrains.** The PreToolUse rule "WORKING and `claimed_by === active_agent`" reads a file the builder can edit. **Fix (minimum):** the orchestrator creates the packet and commits it on the base branch (or a protected ref) before the builder starts. The builder may only *append* to its own message ledger and write its own handoff artifact. `validate` compares the packet at the claim commit with the packet at HEAD and fails if `allowed_files`, `forbidden_touches`, `acceptance_criteria` or `mode` changed. CODEOWNERS plus the required CI check make that binding.
4. **Claim storage and worktrees.** Packets live under `.agents/a2a/tasks/` in the working tree. With `isolated-worktree` or sharded worktrees, each worktree has its own copy, so one agent's `WORKING` claim is invisible to another and the lease cannot be exclusive. **Fix:** put live claim state somewhere shared: `$(git rev-parse --git-common-dir)/agent-claims/` (shared by all worktrees, never committed), with the committed packet holding only the immutable task definition. Remote exclusivity (two machines) needs a git ref or GitHub issue assignment; state this limit.
5. **No transition table.** The state enum is given but not who may move which state. For example: only the orchestrator or owner may set `COMPLETED`, `CANCELED`, `BLOCKED_ESCALATED`; only the builder may set `WORKING` and `READY_FOR_AUDIT`; `REVISE_REQUESTED` only from `READY_FOR_AUDIT`. Without this the mailbox is conventions again. Encode it as one table in code, tested.

Other schema notes:
- `base_sha: z.string().min(7)` accepts any 7 characters. Use `/^[0-9a-f]{40}$/` (or 64 for SHA-256 repos).
- `lease_expires_at` has no renewal or reaper semantics: say who renews and what an expired lease does.
- `failure_signatures` needs a definition of "same signature" (hash of check ID plus normalised first error line) or the 2-strike rule is not implementable.
- Add `waiver_ref` to the task so a pass-by-waiver is visible in the packet, and give `WaiverRecordSchema` an `expires_at` or `scope` so waivers cannot become permanent. `approved_by` must be a human or the configured owner; an agent must not approve its own waiver. `waivers.jsonl` being append-only is a convention; git history plus CODEOWNERS is what makes it true.
- `AgentCardSchema.version: z.literal("2.0")` should be the schema version, separate from the package version.

### 3.3 Part D hooks (Part E item 2): Claude Code PreToolUse on Windows

Verified in this session: hooks fire on Bash and Write in the VS Code extension, the denial text reaches the model, and the same operation can be retried after facts are stated. **Not tested:** a custom hook of our own. The contract below comes from Claude Code's documented hook behaviour as I know it and should be verified on a real install before it goes into the design as fact.

- **Location:** `.claude/settings.json` (committed, shared) or `.claude/settings.local.json` (personal). Project hooks are subject to the workspace trust prompt, so an unattended run in a never-opened repo may not have them active. This is the same shape as the "approve once before unattended runs" caveat for `.mcp.json`, which I confirmed in section 4.7.
- **Contract:** the hook gets JSON on stdin (`tool_name`, `tool_input`, `cwd`, `session_id`, `hook_event_name`). To block, either exit with code 2 and write the reason to stderr, or exit 0 and print a JSON object with `hookSpecificOutput.permissionDecision: "deny"` and a reason. Other non-zero exits are non-blocking, so **the hook must catch its own errors and deny deliberately** (fail closed), or a bug becomes a bypass.
- **Matcher:** `Edit|Write|MultiEdit|NotebookEdit|Bash`. Guarding Edit/Write alone is not enough, because the agent can write files through Bash. Parsing arbitrary shell for writes is unreliable, so do not make the hook the only control. For Bash, deny only **named authority commands** (`git push` to protected refs, `gh pr merge`, `npm publish`, `git tag`, `git push --tags`, `git config core.hooksPath`, `--no-verify`) and rely on pre-commit and CI for file scope.
- **Windows and quoting:** keep the command line trivial: `node "$CLAUDE_PROJECT_DIR/.claude/hooks/claim-guard.mjs"`, with the logic in a Node file, so there is no PowerShell versus Git Bash difference in the settings string. Quote the path: **this repo has a directory with a space (`app_module_ development`)**, so an unquoted path breaks. Normalise `\` to `/` before matching `allowed_files`. Do not rely on `bash`, `jq`, `sed` or `grep` being on PATH inside the hook.
- **Other harnesses:** Antigravity CLI and Codex do not share this hook mechanism as far as I know (Codex has approval policies, not PreToolUse). So the PreToolUse hook is a **Claude Code-only convenience**. The cross-harness guarantee has to be git hooks plus the required CI check. State that in the harness matrix so nobody assumes parity.
- **Subagents:** confirm on a real install that hooks also run for subagent tool calls. If they do not, a subagent is a bypass of the claim rule.

### 3.4 Part B (protocols)

- **MCP:** adopt. Agree. I would not add Chrome DevTools MCP as a provisioned provider in 2.0; it is a local browser-control surface and does not belong in the docs-provider allowlist, which is deliberately "docs only, selected by ID". Keep it as guidance.
- **A2A:** adopt as a **file-based profile**, but call it "A2A-inspired" in the docs, not "A2A v1.0 binding", unless we intend to claim conformance. My recollection is that A2A task states include `submitted, working, input-required, completed, canceled, failed, rejected, auth-required, unknown`. The proposal's enum has no `FAILED` or `REJECTED` and adds `REVISE_REQUESTED`, `PAUSED_QUOTA_SAFE_HARBOUR` and `BLOCKED_ESCALATED`, which are not A2A states. Extensions are fine, but verify the state names against the spec before the design doc is final, and add `FAILED` and `REJECTED` (a builder must be able to decline a packet). I have not checked the spec text in this session.
- **Reject/defer table:** agree with all four (UCP and AP2 reject, A2UI and AG-UI defer).
- **Agent Cards:** useful for routing, but for a repo with two agents they are paperwork. Make them optional and generated: `init` writes cards from the detected harnesses; a human edits them only to restrict permissions.
- **Message ledger (JSONL):** two agents appending to one JSONL file on different branches will merge-conflict. Use one file per message (`messages/<taskId>/<ts>-<actor>.json`), or keep the ledger out of git (shared common-dir, like claims) and commit only the final handoff and verdict.

### 3.5 Part C (modes)

- The five modes are right and the selection signals are good, but **signals must be computed, not self-declared**. File count and "disjoint `allowed_files`" can be measured from the packet; "risk class" cannot. Let the orchestrator set `risk`, but add path-based **floors** in config (any change to `firestore.rules`, auth, billing, `.github/**` or `package.json` dependencies forces `high`), and let `validate` raise, never lower, the declared mode.
- **Mode 5 (swarm):** specify the criteria and the packet shape in the design doc, but ship it as "specified, not implemented" in 2.0.0. The serialized merge queue, sharded worktrees, circuit breaker and port isolation are each a project. The criteria `>= 4` tasks and 100% disjoint globs are a good default. Note that "disjoint globs" is not "disjoint semantics" (two tasks can both depend on a shared type file neither lists), so require a check that no task reads a file another task writes (`preseeded_context` versus `allowed_files`).
- **Mode 4 (subagents):** it is a sub-process of a parent task, not a separate packet. Using `mode: "subagent"` on a top-level `TaskPacket` suggests it is a peer. Make it a field on the parent (`subagent_calls[]`) with a returned artifact and no claim of its own.
- Reconcile the **7 existing topologies** with the **5 modes** (section 4.3).

### 3.6 Lifecycle doc (Stages 0 to 6)

Strong on intent. Concerns:
- **Stage 4's "1-turn readiness check" for every mode** conflicts with the overhead requirement. Require it only for modes 3 to 5.
- **Stage 4 quota safe-harbour and the phone-push loop** depend on quota numbers an agent cannot read reliably, and on an Antigravity notification feature. Treat as a documented convention until a harness exposes a real API. A `budget-ledger.json` with self-estimated percentages is a number the agent invents.
- **Stage 6 "Builder never pushes to protected branches"** is the right rule and is enforced only by the server-side controls in 3.1 (G4).
- **"Only an Exit-0 validate receipt may transition an Epic to Done... the next sync reverts the board status"** has the same self-reported-receipt problem. The authority has to be a CI run on the merge commit, not a local receipt.
- The lifecycle assumes the package owns GitHub Projects v2 sync. That needs a token with project scope and an API surface that changes; it should be its own epic.

---

## 4. Answers to the Part E checklist

### 4.1 (Item 1) Independent repo gaps
See section 2 (C1 to C12). Most important: C1/C2 (the existing blast-radius check is wrong in edge cases), C3 (hard-coded toolchain), C4 (CJS untested), C6 (no release guard in `publish.yml`).

### 4.2 (Item 2) PreToolUse hooks on Windows
See 3.3. Short version: `.claude/settings.json`, JSON on stdin, exit 2 or a JSON deny to block, fail closed on hook errors, a tiny `node` command with a quoted path, Edit/Write plus a narrow Bash denylist, and git hooks plus CI as the real backstop. The GateGuard env vars exist in source and match the documented behaviour; I did not test that they suppress the denials, and they are opt-in and ECC-specific.

### 4.3 Topologies versus modes (a gap the proposal did not address)
The package ships 7 topologies (`human-only` to `ai-swarm-pipeline`) and the proposal adds 5 modes. They are different axes: a **topology** is who and what is *available* in this repo (a roster), a **mode** is how one *task* is run. Recommend: keep `topology` as the repo-level roster (collapsing the 7 presets to what the new `roles` schema can express), and make `mode` a per-task field with a repo-level `max_mode` and the path-based risk floors. Document the v1 to v2 mapping in `migrate`.

### 4.4 (Item 3) Zod v4 migration and consumer compatibility
- **Option A (proposal):** peer `>=4 <5`. Clears the advisory properly, but any consumer on zod 3 is forced to upgrade at the same time and cannot mix v3 and v4 schemas in one `z.object`.
- **Option B (evaluate first):** import from `zod/v4` and set peer `>=3.25 <5`. Zod 3.25.x ships the v4 API under `zod/v4` and zod 4 keeps that subpath, so one build could serve both. Caveat: if a consumer embeds our exported schemas inside its own zod 3 schemas, a v4 schema cannot be used there. **I have not audited who imports `@epicscrum/agent-framework/schemas`.** That search across the 16 repos is the first migration task. If nobody composes our schemas (they only call `validate` and the CLI), Option B is safe. Also note a zod 3 consumer is still exposed to the advisory itself, so Option B moves our own dependency off the advisory but does not fix theirs.
- **CJS build:** `tsconfig.cjs.json` uses `moduleResolution: node10`, which ignores package `exports` subpaths such as `zod/v4`. It may need `node16`/`nodenext` for the CJS build. I did not build this; it is the first thing to try in the migration spike, and it is why C4 (CJS smoke) must land **before** the zod change. `postbuild.mjs` itself (it only writes the two `package.json` type markers) is unaffected by zod.
- **Upgrade order:** (1) audit consumers; (2) add the CJS smoke and gate self-tests on 1.x; (3) publish `agent-framework` 2.0.0; (4) `e2e-harness` and `testing` next, only if they import our schemas; (5) apps last, on their own schedule. Nothing in the apps should block on the package if Option B holds.
- The advisory is dev-only and `npm audit --omit=dev` reports 0. Do not let the zod migration gate the claim and hand-off work; they are independent, and the migration is the riskier release.

### 4.5 (Item 4) Markdown parser contract for `00-EPIC-index.md` and `SPRINT-*.md`
Recommendation: **frontmatter for machine fields, tables only for human display**, and a deliberately small parser.
- Each `EPIC-*.md` and `SPRINT-*.md` starts with a frontmatter block delimited by `---`. The parser accepts a strict subset: `key: value` scalars, inline `[a, b]` lists, no anchors, no multiline, no nested maps. Anything outside the subset is a hard error with a line number. That keeps it zero-dependency (roughly 60 lines) and unambiguous.
- `00-EPIC-index.md` is **generated** from the epic files' frontmatter (`backlog index --write`), not hand-parsed. Parsing a hand-edited table with regex is where drift and silent misreads come from. `backlog check` fails if the index is stale.
- Section A/B/C membership is derived from `status`, not from which heading a row sits under.
- One rule for ambiguity: an unknown key, a duplicate key, a missing required key or an invalid enum value is an error, never a skip.
- Reuse the field names in `epic-backlog-schema.md` or document the migration. I did not re-read that file in this pass, so confirm the field mapping in the design doc.
- Open decision for the owner: AGem proposes Markdown as the only source of truth (<consumer-app> Markdown style), while `epic-backlog-schema.md` defines `backlog.json`. Pick one before writing the epic.

### 4.6 (Item 5) Visual gate ergonomics
- I could not verify `gemini-decision-2`, `POST /v1beta/decisions`, `NoulQuestion`/`ScoreQuestion` or the stated pricing. AGem reports a live docs check; treat those as AGem's claims until the design doc cites the doc URL and retrieval date.
- **Keep the judge out of the core package.** The capture half (Playwright, `data-visual-id` manifest, geometry and console-error checks) is deterministic, free and offline, and belongs with `e2e-harness`. The model judge is an optional plugin behind an interface (`VisualJudge`), because it sends screenshots to an external service.
- **Offline and no-key behaviour must be defined, not discovered:** when `GEMINI_API_KEY` is absent, the visual gate returns `skipped (judge unavailable)` and the deterministic capture checks still run. A frame marked `judge: required` with no judge available must fail closed; otherwise report `skipped`. Never silently pass.
- **Privacy:** screenshots of apps with real customer data would leave the machine. Require seeded fixtures only, no production URLs, and document it. The key is read from an env var by name only and never written to config.
- **Dev-server reuse:** reusing an existing `localhost` server is where the "wrong tree" failure lives. A health endpoint returning the served commit SHA and checkout path only exists if the app adds it. Make that an explicit, optional contract (for example `/__build-info`) and fail the visual gate if the SHA does not match `HEAD`, rather than assuming.
- "Option C" geometry is referenced in both documents but not defined. Define it or drop it.

### 4.7 (Item 6) Optional pre-work: `claude mcp list` (done)
Ran in a scratch repo outside any real repo (`<os-temp>/mcp-scratch`) using the published `@epicscrum/agent-framework@1.1.2`:
- `init dual-agent-loop --harnesses=claude-code,vscode` wrote `.mcp.json` with a single `claude-code-docs` server (`type: http`, `https://code.claude.com/docs/mcp`), plus `AGENTS.md`, `CLAUDE.md`, `agent-framework.config.json`, `.agents/` and `.epicscrum/`.
- `claude mcp list` **discovered** the server and reported `claude-code-docs: https://code.claude.com/docs/mcp (HTTP) - ⏸ Pending approval`. It does not connect until the user approves project MCP servers.
- So the item moves from "unverified" to **"discovered and valid, pending interactive approval; no real tool call made"**. This confirms the existing install hint ("approve once before any unattended run") and means an unattended Claude Code run in a fresh clone has no docs MCP. v2 should print this clearly, and `validate` should report "pending approval" rather than "ok" where it can detect it.
- Not tested: the `vscode` harness on its own (it writes the same `.mcp.json`), the legacy Gemini CLI writer, Antigravity header env expansion, and the `mcp(<server>/*)` allow rule.
- Only `claude-code-docs` was written for these flags; the other providers are opt-in or auto-detected.

### 4.8 (Item 7) Over-engineering
See section 9.

---

## 5. Does the design meet the "must be solved structurally" list?

| Requirement | AGem's design | My assessment |
| :--- | :--- | :--- |
| Claim before work; no claim means the gate fails closed | PreToolUse plus git hooks plus `validate` | **Partly.** Add the required CI check and an orchestrator-written, tamper-checked packet. Claim state must be shared across worktrees (3.2 item 4). |
| Who may push, merge, release, close | Hook denylist for the builder role | **Not structurally.** Needs server-side rulesets, tag protection, a protected publish environment and `publish.yml` guards (C6). Hooks are advisory. |
| Schema-validated hand-off; claims checked against git, registry, CI | `HandoffArtifact` with receipts | **Partly.** Receipts must be re-derived by `validate` or CI, not trusted. Registry (npm) and CI checks are named but not specified; give each an explicit verifier (for example `npm view` and `gh run list` for the SHA). |
| Gate runs real tools; gate has tests that fail if a command is wrong | Self-tests for command strings | **Needs more.** Strings are not enough; run the gate against fixture repos (section 7) and make unknown check IDs an error. |
| Waivers explicit, recorded, rare | `waivers.jsonl` | **Partly.** Add scope and expiry, human approver only, and surface in `validate --json`. |
| Overhead scales with task size | Mode matrix | **Not yet.** Mode 1 still needs a full packet. See section 9. |
| Compatibility with hooks and the epic backlog schema, or a migration | GateGuard env vars; `migrate` command | **Partly.** GateGuard opt-in only; backlog decision still open. |

---

## 6. Per-harness install behaviour for 2.0.0

| Harness | Enforcement available | What `init` should do | Verified? |
| :--- | :--- | :--- | :--- |
| Claude Code (CLI and VS Code) | PreToolUse hooks, `.mcp.json` | Merge a hook entry into `.claude/settings.json` (never overwrite), `.mcp.json` as today | MCP discovery verified (4.7). Custom hook not yet tested. |
| Antigravity CLI | MCP config, allow rules; no PreToolUse equivalent known to me | `.agents/mcp_config.json` as today; rely on git hooks and CI | Config loading verified in 1.1.x; allow rule unverified. |
| Codex | Approval policy, `.codex/config.toml` | Managed block as today; rely on git hooks and CI | Config loading verified in 1.1.x. |
| Gemini CLI (legacy) | `.gemini/settings.json` | As today | Unverified. |

`init` must **plan then write** exactly as docs provisioning does today (read-only plan, ownership hashes in `.epicscrum/sync-manifest.json`, conflicts reported, `--force` to override). Reuse that machinery for hooks and git hooks. Setting `core.hooksPath` is a git config change: do it per repo with `git config --local`, and print it.

---

## 7. Gate self-test plan (fixtures, not strings)

Build a test helper that creates a temp git repo with a base commit, then drive `validate` through scenarios and assert pass/fail:

1. No packet at all: fail closed.
2. Packet present, no claim, edits made: fail.
3. In-scope change committed on a branch (diff against `base_sha`): pass.
4. Out-of-scope file committed on a branch: **fail** (the bug AGem found in G2).
5. Out-of-scope file staged only; untracked only; deleted; renamed into scope: each fails.
6. Packet edited after claim (widened `allowed_files`): fail.
7. Expired lease: fail. Claim by a different agent: fail.
8. Receipt claims exit 0 but the real check fails: fail (receipts not trusted).
9. Unknown check ID in the packet: fail. Free-form command in a check field: schema rejection.
10. Glob table tests for `**/`, `?`, dotfiles, Windows separators and case.
11. A command-inventory test that reads the check map and asserts each executable resolves (for example `npx @epicscrum/codesentry --version`), so a wrong command fails CI instead of failing in a consumer repo. Run it in a CI job with network, separate from the unit suite.
12. Waiver: a valid waiver passes and is listed; an expired or agent-approved waiver fails.

---

## 8. Validation plan (real installs)

Before tagging 2.0.0: a scripted run in a scratch repo for each harness that does `init`, then a negative test (builder attempts a push, an out-of-scope edit and a self-claim) and a positive test (a full claim, build, handoff, review and merge on a fixture). Record outputs in the epic's delivery notes. Include the interactive items I could not do: approving `.mcp.json` in Claude Code and making one real docs tool call; the Antigravity allow rule; the hook running for subagent tool calls.

---

## 9. What to cut or simplify (over-engineering)

**Cut from 2.0.0 (separate epics, after the core ships):**
- Two-Gear visual judge (keep only the deterministic frame manifest if wanted; the judge is a plugin).
- `backlog push|pull|upstream` and GitHub Projects v2 sync.
- `budget-ledger.json`, quota safe-harbour and phone push. Document as convention.
- Swarm (Mode 5) implementation. Keep the criteria in the design doc.
- Agent Cards as hand-edited files (generate them instead).

**Keep in 2.0.0 (the actual retrospective fixes):**
claim and packet schema with a transition table; shared claim state; git hooks plus a required CI check; protected-branch and release controls (scaffolded and verified); a handoff artifact re-verified by `validate`; fixture-based gate self-tests; waivers; `validate --json`; `migrate`; the zod migration; per-harness install; CJS smoke; `publish.yml` guards.

**One-line fix path (make it effortless):**
- `agent-framework claim --quick <files...>` (or a hook that does it on first edit) creates a packet with `mode: solo`, `base_sha` = HEAD, `allowed_files` = the named files and one implicit acceptance criterion (`gate:default`), and claims it in one step. No readiness check, no artifacts, no message ledger.
- Mode 1's `validate` runs the default checks only. Its exit evidence is the PR itself plus the required CI check.
- A path-based **trivial lane**: docs-only and comment-only changes under configured globs need no packet, only the CI check. Keep the list short and owner-controlled. It is an exception to claim-before-work, so it must itself be a recorded, reviewable choice and not an agent decision.
- Cap the required packet fields for Mode 1: `task_id`, `base_sha`, `allowed_files`, `mode`, `state`, `claimed_by`.

---

## 10. Open questions for the owner

1. **Backlog source of truth:** Markdown only (<consumer-app> Markdown style) or `backlog.json` (current `epic-backlog-schema.md`)? This blocks the parser contract.
2. **Is the zod change allowed to force consumers to zod 4** (Option A), or must zod 3 consumers keep working (Option B)? Needs the consumer audit first.
3. **Server-side enforcement:** are you willing to enable GitHub rulesets, tag protection and a publish environment with a required reviewer on `epicscrum-org` repos? Without them, push/merge/release rules are advisory.
4. **Who approves a waiver and who may "close"?** Owner only, or the orchestrator for low-risk epics?
5. **Where does live claim state live** (git common dir, a git ref, or a GitHub issue assignment)? Trade-off: local simplicity versus cross-machine exclusivity.
6. **Role vocabulary** (C9): choose one set before the schemas are written.
7. **Do we claim A2A conformance** or call this an A2A-inspired profile?
8. **Visual judge:** is sending seeded-fixture screenshots to an external model acceptable, and is it in or out of 2.0.0?
9. **Trivial lane:** do you want a no-packet lane for docs-only changes, and who owns its glob list?
10. **Who runs the downstream consumer audit** (which of the 16 repos import `@epicscrum/agent-framework/schemas`)?

---

## 11. Suggested next steps (design phase only)

1. Agree the trust model (3.2 items 1 to 4) and the cut line (section 9).
2. Owner answers questions 1, 2, 3 and 5; they unblock the design document.
3. Run the consumer audit and a zod `v4` plus CJS spike **in a scratch clone** to settle Option A versus B.
4. Merge AGem's analysis and this review into one design document, then write the v2 epics with a `DISPATCH.json` (or its v2 packet) created before any build starts.

---

## Appendix: what I did and did not verify

**Verified in this session:** the source files listed at the top; the GateGuard env var names in source; GateGuard's denials of the first Bash call, a destructive command and the first Write; `init` output and `claude mcp list` result in a scratch repo (4.7).

**Not verified (do not treat as fact):** that the GateGuard env vars suppress the denials; the Claude Code hook JSON contract for a custom hook (from documented behaviour); whether hooks run for subagent calls; the A2A state names; `gemini-decision-2` and its pricing; the behaviour of `zod/v4` with `moduleResolution: node10`; which repos consume the package's schemas; the contents of `epic-backlog-schema.md` in this pass.
