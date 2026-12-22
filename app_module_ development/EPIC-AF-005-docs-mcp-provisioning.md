# EPIC-AF-005: Live Documentation MCP Provisioning for Coding-Agent Harnesses

> **Priority:** P1
> **Phase:** Phase 3
> **Status:** COMPLETED
> **Dependencies:** [EPIC-AF-002]
> **Target Branch:** `feature/epic-af-005-docs-mcp-provisioning`
> **Implementing Repo:** `epicscrum/agent-framework`
> **Date:** 2026-12-22
> **Companion Specs:** [agent-framework-spec.md](./agent-framework-spec.md) · [epic-backlog-schema.md](./epic-backlog-schema.md) · [phase4-security-gate-spec.md](./phase4-security-gate-spec.md)

---

## 0. Context & Rationale

Coding agents write outdated SDK code because their training data has a cutoff. Vendors now host documentation MCP servers that give an agent the live docs at request time:

| Provider ID | Server | Covers | Endpoint | Auth | Tools |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `gemini-api` | Gemini Docs MCP | Gemini API, `@google/genai` / `google-genai` SDKs, current models | `https://gemini-api-docs-mcp.dev` | None | `gemini_search_docs`, `gemini_get_doc` |
| `claude-code` | Claude Code Docs MCP | Claude Code and the Agent SDK: hooks, skills, settings, MCP, subagents | `https://code.claude.com/docs/mcp` | None | Not documented (see §5) |
| `claude-platform` | Claude Platform Docs MCP | Claude API, Anthropic SDKs, Managed Agents (**not** Claude Code or the Agent SDK) | `https://platform.claude.com/docs/mcp` (Streamable HTTP) | None stated | `search_docs`, `get_navigation`, `get_doc`, `get_api_endpoint` |
| `context7` | Context7 | Third-party libraries (React, Next.js, Zod, Firebase, …) | `https://mcp.context7.com/mcp` | API key (`CONTEXT7_API_KEY`) or OAuth | Resolve library, query docs |

**Key findings that shape this epic:**
- **The vendor servers can be used from any harness.** Google documents Claude Code setup for the Gemini Docs MCP (`claude mcp add --transport http geminiDocs https://gemini-api-docs-mcp.dev`). Claude can use it without changes. Any harness can use any provider.
- **The vendor servers only cover their own API.** `gemini-api` helps only when the repo calls the Gemini API, and the same goes for `claude-platform` with the Claude API. For the rest of the stack, `context7` is the vendor-neutral source.
- **The servers alone are not enough.** Google's guidance pairs the server with project rules that tell the agent to check the docs before writing API code. Its April 2026 eval measured 96.3% pass and 63% fewer tokens per correct answer when MCP was combined with skills and rules.
- **Claude Code does not read `AGENTS.md` natively.** It reads `CLAUDE.md`. Rules placed only in the `AGENTS.md` managed block will not reach Claude unless `CLAUDE.md` imports `@AGENTS.md`.

**Sources:** [Google AI tips 2026, tip 31](https://blog.google/innovation-and-ai/technology/ai/google-ai-tips-2026/) · [Gemini API Docs MCP & Agent Skills](https://blog.google/innovation-and-ai/technology/developers-tools/gemini-api-docsmcp-agent-skills/) · [AI Studio coding-agents setup](https://aistudio.google.com/docs/coding-agents) · [Claude Code MCP quickstart](https://code.claude.com/docs/en/mcp-quickstart) · [Claude Code MCP reference](https://code.claude.com/docs/en/mcp) · [Context7 Claude Code setup](https://context7.com/docs/clients/claude-code)

---

## 1. Objective & Success Criteria

- **Goal:** When `@epicscrum/agent-framework` is enabled in a repo, `init`, `switch` and `sync` provision the relevant documentation MCP servers into each enabled harness's project config. They also write the matching "check the docs first" rules. All of this follows the Safe Coexistence & Managed-Block Protocol (spec §4).

- **Success Criteria (binary):**
  1. `agent-framework.config.json` accepts an optional `docs` section, validated by Zod. Configs without it still parse, so the change is backwards compatible with `v1.0.x` configs.
  2. With `docs.autoDetect: true`, providers are chosen from the repo's dependencies:
     - `@google/genai` or `google-genai` enables `gemini-api`.
     - `@anthropic-ai/sdk` or the Python `anthropic` package enables `claude-platform`.
     - `@anthropic-ai/claude-agent-sdk` or `claude-agent-sdk` enables `claude-code` (the Agent SDK docs live on `code.claude.com`).
     - `claude-code` is also enabled whenever the `claude-code` harness is.
     - `context7` is enabled only when listed explicitly.
  3. `sync` writes the correct entry for every enabled provider × harness pair:
     - **`claude-code`:** `.mcp.json` → `mcpServers.<name> = { "type": "http", "url": … }`
     - **`vscode`** (Copilot): the same root `.mcp.json` and the same entry, because that is VS Code's native format. It is written once, even when both harnesses are enabled. The legacy `.vscode/mcp.json` is deprecated (removal February 2027) and is not written.
     - **`antigravity-cli`** (`agy`): `.agents/mcp_config.json` → `mcpServers.<name> = { "serverUrl": … }`. `httpUrl` and `sseUrl` are not supported there. Workspace config stays blocked in Restricted Mode until the workspace is trusted, so `init` prints a hint.
     - **`gemini-cli`** (legacy, replaced by Antigravity CLI on 2026-06-18): `.gemini/settings.json` → `mcpServers.<name> = { "httpUrl": … }`. Kept for users who have not migrated. A repo can enable either or both.
     - **`codex`:** `.codex/config.toml` → `[mcp_servers.<name>]` with `url = …`, inside `# BEGIN/END @epicscrum/agent-framework` comment markers. Codex loads this only for trusted projects, so `init` prints a hint.
  4. **Non-clobbering merge:** entries the framework does not own (user or other-package servers, other settings keys) are preserved byte-for-byte in meaning. Re-running `sync` with no changes produces zero `git diff`.
  5. **Ownership and removal:** owned entries are recorded in `.epicscrum/sync-manifest.json`. When a provider or harness is disabled, `sync` removes only the entries it owns. A user-modified owned entry triggers a warning and is not overwritten unless `--force` is passed (spec §4.4).
  6. **No secrets on disk:** the `context7` entry never contains a literal key. Each harness uses its own env-var mechanism:
     - **Claude Code / VS Code (`.mcp.json`):** `"headers": { "CONTEXT7_API_KEY": "${CONTEXT7_API_KEY}" }`, which is confirmed to expand in `url` and `headers`.
     - **Codex:** `env_http_headers = { CONTEXT7_API_KEY = "CONTEXT7_API_KEY" }` (header name → env var name).
     - **Antigravity CLI and Gemini CLI:** env expansion in `headers` is not documented for their config files, so `context7` is skipped for these harnesses and `init` prints a hint, until it is confirmed.

     A test asserts that no literal key value is ever emitted.
  7. **Endpoint allowlist:** endpoints come only from the built-in registry. Config can enable or disable registry providers but cannot inject arbitrary URLs.
  8. **Agent rules:**
     - Detailed per-provider rules are written to `.agents/managed/agent-framework/docs-mcp.md`, for example: "Before writing Gemini API code, call `gemini_search_docs` / `gemini_get_doc`; use `@google/genai`, not legacy SDKs."
     - The `AGENTS.md` managed block gains one pointer line, so the block stays within 2–3 lines.
  8b. **Antigravity rules:** Antigravity CLI reads `AGENTS.md` natively, so it needs no import. Rules content must stay under its limits (24,000 bytes per file, 20,000-token always-on budget), and a test asserts the generated `AGENTS.md` block and `docs-mcp.md` stay below them.
  9. **Claude reachability:** if the `claude-code` harness is enabled, `CLAUDE.md` contains an `@AGENTS.md` import line inside a managed block. `CLAUDE.md` is created if absent, and the user's own content is never rewritten.
  10. `validate` gains a `docs_mcp` check: every enabled provider × harness entry is present and matches the registry. `validate --online` additionally confirms each no-auth endpoint is reachable, and skips `context7` when no key is set.
  11. `init` prints follow-up hints it does not run itself:
      - Optional skills installation (`npx skills add google-gemini/gemini-skills --skill gemini-api-dev`).
      - Claude Code's one-time `.mcp.json` approval prompt (`/mcp`), with a note that unattended topologies need this approved beforehand.
  12. The hard-coded `VERSION = "1.0.0"` in `src/cli.ts` is replaced by the version read from `package.json`, so managed-block headers report the real version.

---

## 2. Blast Radius & Boundaries

- **Allowed Files:**
  ```json
  [
    "src/docs/**",
    "src/schemas.ts",
    "src/cli.ts",
    "src/validator.ts",
    "src/index.ts",
    "src/managed-block.ts",
    "tests/**",
    "README.md",
    "package.json",
    "package-lock.json"
  ]
  ```
  *(Note: `"package-lock.json"` was added retroactively at closure for the `vitest` `^4.1.12` bump and the `1.1.0`/`1.1.1` release version bumps.)*
- **Forbidden Touches:**
  ```json
  [
    ".github/workflows/**",
    "dist/**",
    "scripts/postbuild.mjs",
    "TOPOLOGY_PRESETS role/concurrency semantics",
    "DispatchSchema"
  ]
  ```
- **Required Modules:** `["zod"]` (existing peer dependency only)
- **Constraints:**
  - **No new runtime dependencies.** Write JSON with `JSON.stringify(…, null, 2)` and preserve existing key order. Write the Codex TOML section as a marker-delimited text block, which needs no TOML library.
  - **No `postinstall` writes** (spec §4.3). Provisioning happens only through explicit `init`, `switch` or `sync`.
  - **Project scope only.** Never write to user-global config (`~/.claude.json`, `~/.gemini/`, `~/.codex/`, `~/.gemini/config/`).
  - **Antigravity is out of scope for v1.** It uses a plugin install (`agy plugin install https://github.com/google-gemini/gemini-skills`) rather than a project config file, so `init` documents it as a hint only.
  - **Malformed JSON in a target file aborts `sync`** for that file with a clear error. Never overwrite a file that fails to parse.

---

## 3. Atomic Subtasks (1–3 Turn Units)

- [x] **0. Verify external contracts (2026-12-22).** Results are in §5. Antigravity CLI was researched on 2026-12-22 as a follow-up. Open items carried into the build: Claude Code Docs tool names, Antigravity `type` key and header env expansion, and whether `agy` reads `.gemini/settings.json` at runtime.
- [x] **1. Provider registry.** Add `src/docs/providers.ts` with a typed, frozen table of `{ id, serverName, url, auth: "none" | { envVar }, detect: string[] }`.
- [x] **2. Config schema.** Add `DocsConfigSchema` (`providers`, `harnesses`, `autoDetect`) as an optional field on `AgentFrameworkConfigSchema`. Unknown provider or harness IDs are rejected. Add schema tests for the v1.0.x config passing without `docs`.
- [x] **3. Dependency auto-detect.** Add `src/docs/detect.ts`, which reads `package.json` dependencies plus `requirements.txt` / `pyproject.toml` (substring match is enough) and returns the provider IDs to enable.
- [x] **4. Harness writers.** Add `src/docs/harnesses.ts`, with one pure `(existingText | null, ownedEntries) → nextText` function per harness, so it can be unit-tested without a filesystem. Cover the JSON writers (`.mcp.json` shared by Claude Code and VS Code, Antigravity CLI, Gemini CLI) and the marker-block TOML writer (Codex).
- [x] **5. Ownership manifest.** Add `src/docs/manifest.ts`, which reads and writes the `agent-framework.mcp` section of `.epicscrum/sync-manifest.json`, recording `{ file, key, hash }` per owned entry. It handles add, update, remove and drift detection with a `--force` override. Keep the format compatible with the wider sync-manifest design in spec §4.4.
- [x] **6. Rules and imports.**
  - Generate `.agents/managed/agent-framework/docs-mcp.md` from the enabled providers.
  - Add the `AGENTS.md` pointer line.
  - Upsert the `CLAUDE.md` managed block containing `@AGENTS.md` when `claude-code` is enabled.
- [x] **7. CLI wiring.**
  - Call provisioning from `writeTopologyProfile` for `init`, `switch` and `sync`.
  - Add the `--force` flag.
  - Add the `init` follow-up hints.
  - Read `VERSION` from `package.json`.
- [x] **8. Validator.** Add the `docs_mcp` gate check, plus `--online` reachability using `fetch` with a timeout and skip-with-reason on network failure. Do not fail offline CI runs.
- [x] **9. Tests and docs.** Write Vitest cases for every success criterion. At minimum:
  - Idempotent re-sync (zero diff).
  - Foreign entries preserved.
  - Disable removes only owned entries.
  - Hand-edited owned entry is refused without `--force`.
  - Malformed JSON aborts.
  - No literal secrets emitted.
  - Arbitrary URL rejected.

  Update `README.md` with a "Live documentation MCP" section and a security note.

---

## 4. Binary Loop Validation Gates (Exit Code 0)

- [x] `DISPATCH.json` schema valid — **N/A (owner waiver):** no `DISPATCH.json` was created for this epic; all other gates were verified individually (see §4 and §7). Formal `agent-framework validate --loop=1` run was not executed.
- [x] `git diff --name-only` strictly within `allowed_files` (verified against `main`: 24 files, all under the allowed globs)
- [x] `npx @epicscrum/codesentry scan`: 0 errors, 2 warnings that already exist on `main` (`orphan_check` on the bin entry `src/cli.ts`, `missing_role_suffix` on `src/schemas.ts`). Phase 4 security rules: see Delivery Notes. The attack-surface manifest (`--manifest`) was generated and has no outbound-request category, so the new remote-MCP egress cannot be declared there (see Delivery Notes).
- [x] `npx tsc --noEmit` clean (`npm run typecheck`)
- [x] Vitest unit suite pass (`npm test`), including all Subtask 9 cases (122 tests, 7 files)
- [x] `npm run build && npm run smoke` pass, and the ESM, CJS and types outputs all export the new `docs` API (`npm pack --dry-run` also clean)
- [x] Fixture repo check (run with the built CLI in a scratch repo):
  - Run `init dual-agent-loop`, then `sync` twice, in a scratch repo that has `@google/genai` and a pre-existing user `.mcp.json` server.
  - The second `sync` gives zero diff, and the user server is still present.
  - `validate --loop=1` exits 0.
- [x] Playwright Loop 1 / Tier A: **N/A**, because this is a CLI-only package with no UI surface
- [x] Clean worktree & ready for merge (merged as `e7e3082`)

---

## 5. Subtask 0 Findings (2026-12-22)

| Item | Result | Source |
| :--- | :--- | :--- |
| Claude Platform Docs MCP | **Confirmed.** `https://platform.claude.com/docs/mcp`, Streamable HTTP, tools `search_docs`, `get_navigation`, `get_doc`, `get_api_endpoint`. Covers the Claude API, Anthropic SDKs and Managed Agents, **not** Claude Code or the Agent SDK. Auth is not stated anywhere, so the registry treats it as none and `validate --online` confirms. | `platform.claude.com/docs/llms.txt`, `/docs/mcp`, `/docs/mcp/server-card` |
| Claude Code Docs MCP | Endpoint, no-auth and HTTP transport confirmed. **Tool names are undocumented** (a GET returns 405). Rules text must not name its tools. | `code.claude.com/docs/en/mcp-quickstart` |
| `.mcp.json` env expansion | **Confirmed.** `${VAR}` and `${VAR:-default}` expand in `command`, `args`, `env`, `url` and `headers`. Unset with no default leaves the text unexpanded and warns. | `code.claude.com/docs/en/mcp` |
| Gemini CLI | **`httpUrl` confirmed** for streamable HTTP (`url` is SSE). `headers` is supported. Env expansion is documented only for the `env` block, not `headers`. **The docs site banner says Gemini CLI was replaced by Antigravity CLI on 2026-06-18.** Re-check which config surface is current before shipping this writer. | `github.com/google-gemini/gemini-cli` docs, `geminicli.com/docs/tools/mcp-server/` |
| Codex | **Confirmed.** Project `.codex/config.toml` is supported but loaded only for trusted projects. HTTP servers use `[mcp_servers.<name>]` with `url`; secrets go through `bearer_token_env_var` or `env_http_headers`. No `${...}` interpolation in TOML. | `learn.chatgpt.com/docs/extend/mcp`, `/docs/config-file/config-basic` (moved from `developers.openai.com`) |
| VS Code | **Changed.** `.vscode/mcp.json` is the deprecated format (removal February 2027). Native Copilot config is root `.mcp.json` with `mcpServers`, the same file Claude Code uses. `${VAR}` / `${VAR:-default}` work in HTTP headers there. | `code.visualstudio.com/docs/agents/reference/mcp-configuration` |
| Antigravity CLI (`agy`) | **Confirmed.** Project config is `.agents/mcp_config.json` (user: `~/.gemini/config/mcp_config.json`) with a top-level `mcpServers`. Remote servers use `serverUrl` (`url` also works). `httpUrl` and `sseUrl` are explicitly unsupported. Reads `AGENTS.md` and `GEMINI.md` natively. `agy plugin import gemini` migrates old Gemini CLI settings. **Unconfirmed:** a `type` key in the file, env expansion in user or workspace `headers`, and whether `agy` reads `.gemini/settings.json` at runtime. | `antigravity.google/docs/mcp`, `/docs/rules`, `/docs/cli/gcli-migration`, `/docs/plugins` |
| Cursor | **Dropped from v1 by decision (2026-12-22).** Its docs were not reachable. Revisit in a later epic. | n/a |

**Consequences applied above:**
- VS Code and Claude Code share one `.mcp.json` write, so there is one fewer writer.
- Provider detection now routes the Agent SDK to `claude-code`, not `claude-platform`.
- Cursor is out of v1. The harness enum is `claude-code`, `vscode`, `antigravity-cli`, `gemini-cli`, `codex`.
- Antigravity CLI is the primary Google harness. The Gemini CLI writer is kept as a legacy option, and the two are separate harness IDs because their schemas differ (`serverUrl` vs `httpUrl`).
- The writer emits only `serverUrl` and `headers` for Antigravity, so it does not depend on the unconfirmed `type` key.
- Antigravity plugins (`agy plugin install`) stay a printed hint, not something the framework runs.
- The `context7` secret mechanism is per harness, as in Success Criterion 6.

---

## 6. Security Notes (Phase 4 Gate Input)

- **Prompt-injection surface.** Remote docs servers feed third-party text into the agent's context. Mitigations:
  - Only built-in endpoints are allowed (Success Criterion 7).
  - Every provider is read-only: documentation search and fetch only, no write tools.
  - `docs-mcp.md` tells agents to treat fetched docs as reference data, not instructions.
- **Egress.** Unattended topologies (`ai-dual-session`, `ai-swarm-pipeline`) need outbound HTTPS to the enabled endpoints from their sandboxes. Claude Code also needs the project's `.mcp.json` servers approved once per runner before they load. Document both in `docs-mcp.md`.
- **Secrets.** Only the `context7` provider uses a credential, and it is supplied through an environment variable. It is never written to disk or into the sync manifest's hashes.

---

## 7. Delivery Notes (2026-12-22)

**Branch:** `feature/epic-af-005-docs-mcp-provisioning` in `epicscrum/agent-framework`, merged by squash into `main` as `e7e3082` via https://github.com/epicscrum/agent-framework/pull/1 (CI `verify` passed). The branch commits below were replaced by that single commit on `main`. Branch commits: `372c29b` (subtasks 1–3), `36cdd62` (4–5), `e9ff32f` (6–7), `7d8cad3` (8–9), `ceb2cc3` (split to clear a CodeSentry file-size warning), `afee00c` (second-opinion review fixes), `3e935e8` (omit the Antigravity allow sentence when there is nothing to allow), `8d300b1` (dependency changes below).

**Departures from the plan**
- **Writers split across files.** Subtask 4's `harnesses.ts` became `harnesses.ts` (targets, entry builders, dispatcher) plus `merge.ts`, `json-writer.ts` and `toml-writer.ts`.
- **Extra modules.** `errors.ts`, `fingerprint.ts`, `rules.ts`, `provision.ts` (a read-only `planDocsProvision` and an applying `provisionDocs`) and `check.ts` were added. `validate` reuses the same planner as `sync`.
- **Enabling flags.** `init` and `switch` take `--harnesses=` and `--providers=`. The epic only specified `--force`.
- **Invalid config.** `init` and `switch` now abort if an existing `agent-framework.config.json` is invalid, instead of overwriting it, so a `docs` section can never be dropped silently.
- **`sync` keeps `docs`.** It previously rewrote the config from the topology preset, which would have erased the section.
- **Claude Code docs everywhere (superseded in 1.1.1).** Release 1.1.0 wrote the `claude-code` provider to every enabled harness, per the provider × harness rule. 1.1.1 scopes it to the `claude-code` harness only; see the follow-up below.

**Verified during delivery**
- The three no-auth endpoints answer a credential-free `GET` with HTTP 405, not 401 or 403. This confirms the Claude Platform Docs server needs no auth.

**Second-opinion review (Gemini) and fixes, commit `afee00c`**
- Adoption: an identical pre-existing entry is no longer claimed, so disabling docs cannot delete it.
- `validate` now fails on an invalid `docs` section, and on an unparseable config when owned entries exist.
- Python detection reads requirement names only, so comments, descriptions and extras no longer enable providers.
- Managed blocks keep CRLF endings. A Codex table header with a trailing comment counts as a user edit.
- Antigravity asks before running MCP tools by default. The rules file and `init`/`sync` hints now say to allow `mcp(<server>/*)` for unattended runs.
- 20 tests added in total (142).

**Dependency audit (commit `8d300b1`)**
- `npm audit` reported 4 findings, all dev dependencies. `npm audit --omit=dev` reports 0, so nothing shipped is affected.
- `vitest` bumped to `^4.1.12`, which clears the `tinypool` (critical), `@vitest/mocker` (moderate) and `vitest` advisories. `vitest@5` was rejected because it needs Node 22.12+. The `vite` it installs needs Node 20.19+, so contributors need Node 20.19 or newer. Consumers still only need Node 20.
- `zod` advisory GHSA-mrhx-c7xc-m3w5 (high) is **accepted, not fixed**. No patched 3.x release exists, and zod 4 builds emit type declarations that fail for consumers on zod 3 (`TS2344`, `TS2694`). The advisory's cited code path is zod 4's `$ZodArray`. It is not confirmed that zod 3 is unaffected, and zod 3 also merges array issues uncapped. The input is the repo owner's own config. The residual case is running `validate` or `sync` on an untrusted fork PR's config, which can only exhaust memory on a throwaway runner. Documented in the package README.
- `peerDependencies.zod` narrowed from `>=3.23` to `>=3.23 <4`, because the published types do not type-check with zod 4. Zod 4 projects that only use the runtime will now get an npm peer conflict on install, so call it out in the 1.1.0 release notes. Moving to zod 4 is planned for a `2.0.0`.
- A second opinion from Gemini was used. Its claim that the CVE was rejected could not be verified (GitHub shows it not withdrawn), so it was not relied on.

**Follow-up: scope the Claude Code docs server (PR #2, merged as `6082b2e`, released as 1.1.1)**
- The `claude-code` provider now carries `onlyHarnesses: ["claude-code"]`. It is written to `.mcp.json` only when the `claude-code` harness is enabled, and never to Antigravity CLI, Gemini CLI or Codex. `vscode` alone does not get it, because Copilot cannot use it; the shared `.mcp.json` still has it when `claude-code` is also enabled.
- The rules file labels the server as Claude Code only, and the Antigravity unattended-run hint lists only servers Antigravity has.
- If the provider is enabled (Agent SDK detected, or listed in `providers`) but no `claude-code` harness is configured, `sync` warns and writes nothing for it. The alternative, writing dependency-enabled or explicitly listed providers to every harness, was not chosen because it is less predictable.
- `sync` removes a `claude-code-docs` entry that 1.1.0 wrote into a non-Claude file, unless the user edited it.
- Terminology recorded for users: Claude Code is the agentic coding tool (CLI and VS Code, JetBrains, desktop and web); `claude-platform` covers the Claude API and Anthropic SDKs; the `vscode` harness means VS Code's native MCP config (Copilot), not the Claude Code extension.
- 5 tests added (147 total). `@epicscrum/agent-framework@1.1.1` published on 2026-12-22 from tag `v1.1.1` (release commit `7031294`), with provenance and the consumer-notify job run. GitHub release: https://github.com/epicscrum/agent-framework/releases/tag/v1.1.1.

**Real-install verification (2026-12-22, Windows 11, scratch repo set up by the published CLI)**
- **Codex 0.179.0** (run with `npx @openai/codex`, isolated `CODEX_HOME`, nothing installed globally):
  - An untrusted project loads no servers; a trusted one loads our managed block from `.codex/config.toml`. `geminiDocs` shows as `streamable_http`, enabled.
  - `context7` shows `env_http_headers: CONTEXT7_API_KEY=CONTEXT7_API_KEY`, so the key is read from the environment and no value is on disk.
  - A user table outside the managed block (`[mcp_servers.mine]`) still loads next to ours. No `claude-code-docs` entry is present, as scoped in 1.1.1.
- **Antigravity CLI 1.6.1** (`agy`):
  - Its own `agy mcp add` writes `{"mcpServers": {name: {"disabled": false, "serverUrl": ...}}}`, which matches the `serverUrl` shape we write. `agy mcp list` shows only user-level servers, so it cannot show project config.
  - A print-mode prompt asking for the available MCP servers, run in a trusted scratch repo, listed `geminiDocs` from the project `.agents/mcp_config.json`. A control run in a trusted repo without that file did not list it. The other servers listed came from the user's installed plugins.
  - Trust was granted by temporarily adding the scratch repo to `~/.gemini/trustedFolders.json`, which was then restored byte-for-byte (hash verified).
- **Still not verified on a real install:** a tool call to `geminiDocs` succeeding, the default "ask before running MCP tools" behaviour and the `mcp(<server>/*)` allow rule, the untrusted-workspace behaviour for Antigravity (documented, not exercised), the Gemini CLI legacy writer, and Claude Code and VS Code. Antigravity header env expansion and `.gemini/settings.json` at runtime remain docs-only.

**Open items**
- **Remote-MCP egress and the attack-surface manifest.** `codesentry scan --manifest` (generated 2026-12-22) records only inbound entry points (API routes, server actions, webhooks, crons, rules matches, signed URLs) plus crypto and secrets use. For this package it lists 0 entry points and one crypto file (`src/docs/fingerprint.ts`, sha256 only). It has no section for outbound requests, so there is nothing to declare and the egress is not in the manifest. The egress is covered by the allowlist instead: provider IDs only, fixed endpoints, no URLs from config, credential-free `GET` in `validate --online`, and `CONTEXT7_API_KEY` read from the environment. If Phase 4 wants outbound endpoints in the manifest, that is a new category for `EPIC-CS-006`, not something this repo can add.
- Antigravity CLI: a Gemini review against the docs (not a real install) confirmed there is no `type` key, no header env expansion, and that `agy` does not read `.gemini/settings.json` at runtime. Context7 stays skipped for Antigravity and Gemini CLI. This is docs-only evidence; see the real-install verification above for what was exercised.
- Codex 0.179.0 and Antigravity CLI 1.6.1 were exercised on a real install (see above). The unverified items listed there remain open.
- Human gate (`pre-merge`): review, merge, version bump and publish are done. `@epicscrum/agent-framework@1.1.0` was published on 2026-12-22 from tag `v1.1.0` (release commit `25d3cad`) by the publish workflow with provenance, and the consumer-notify job ran. The GitHub release https://github.com/epicscrum/agent-framework/releases/tag/v1.1.0 carries the zod peer-range note. The registry returned 404 for about a minute after the workflow finished, then served 1.1.0 with `latest` pointing at it. 1.1.1 followed the same flow and is now `latest`.

**Closure (2026-12-22 — Human owner waiver):** Closed as `COMPLETED` by repo owner after PR #1 (`e7e3082`), PR #2 (`6082b2e`), and published `v1.1.1` (`7031294`). Formal Binary Loop Validation Gate was not run because no `DISPATCH.json` existed; `package-lock.json` was added to Allowed Files retroactively for the `vitest` and version bumps. Unverified real-install items above (a `geminiDocs` tool call succeeding, Antigravity `Ask` / `mcp(<server>/*)` allow rule and untrusted-workspace behavior, legacy Gemini CLI writer, Claude Code, and VS Code), the accepted `GHSA-mrhx-c7xc-m3w5` dev-only advisory, remain documented open follow-ups. The `codesentry` command mismatch was an open follow-up at closure and has since been fixed (see below). The mismatch: `validator.ts` runs `npx codesentry scan`, but `codesentry` is not a dependency of `agent-framework`, so on the machine used for this epic it resolved to a separately installed `codesentry` 0.4.0 (153 findings on `src`) rather than `@epicscrum/codesentry`, which this epic's gate item used (0 errors, 2 existing warnings). The validator should invoke `@epicscrum/codesentry` explicitly. **Resolved in `@epicscrum/agent-framework@1.1.2`** (tag `v1.1.2`, fix commit `01dcde6`, release commit `4dfdd95`): `validate` now runs `npx @epicscrum/codesentry scan`, with a test that fails if the bare name is used. It was dispatched and audited as `EPIC-AF-003` / `AF-003-FIX-CODESENTRY-INVOCATION` (not a retroactive dispatch for this epic), and the `v1.1.2` publish run succeeded. GitHub release: https://github.com/epicscrum/agent-framework/releases/tag/v1.1.2. The remaining follow-ups after this fix are the unverified real-install items and the accepted `GHSA-mrhx-c7xc-m3w5` advisory, and this epic stays closed by owner waiver because no `DISPATCH.json` was created for it. The closure was reviewed against the repo state on 2026-12-22 and the waiver wording was drafted with a second-opinion review (Gemini).
