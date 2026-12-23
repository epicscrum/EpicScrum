# Modules Roadmap & Initial Backlogs (14 Modules + Design System)

**Status:** Groomed (`2026-12-20`)  
**Original Baseline:** `2026-11-17`  
**Schema:** [epic-backlog-schema.md](../epic-backlog-schema.md)

> **Sequencing Rule:** Foundation tooling (`@epicscrum/agent-framework`, `@epicscrum/codesentry`, `@epicscrum/testing`, `@epicscrum/e2e-harness`) and shared core packages are published with OIDC Trusted Publishing (`--provenance` on public repos).

---

## 0. Published Ecosystem Baseline (Live on `npmjs.com`)

| Package | Version | GitHub Repo | Status |
| :--- | :--- | :--- | :--- |
| `@epicscrum/address-input` | `1.0.1` | `epicscrum/address-input` (Public) | Published (OIDC) |
| `@epicscrum/e2e-harness` | `1.2.0` | `epicscrum/e2e-harness` (Public) | Tagged `v1.2.0` (OIDC publish) |
| `@epicscrum/agent-framework` | `2.0.0` | `epicscrum/agent-framework` (Public) | Published (OIDC) |
| `@epicscrum/codesentry` | `3.2.0` | `epicscrum/codesentry` (Public) | Published (OIDC) |
| `@epicscrum/sa-utils` | `1.0.1` | `epicscrum/sa-utils` (Public) | Published (OIDC) |
| `@epicscrum/firebase-tenancy` | `1.0.1` | `epicscrum/firebase-tenancy` (Public) | Published (OIDC) |
| `@epicscrum/wizard-kit` | `1.0.1` | `epicscrum/wizard-kit` (Public) | Published (OIDC) |
| `@epicscrum/document-engine` | `1.0.1` | `epicscrum/document-engine` (Public) | Published (OIDC) |
| `@epicscrum/email-kit` | `1.0.1` | `epicscrum/email-kit` (Public) | Published (OIDC) |
| `@epicscrum/offline-sync` | `1.0.1` | `epicscrum/offline-sync` (Public) | Published (OIDC) |
| `@epicscrum/testing` | `1.0.1` | `epicscrum/testing` (Public) | Published (OIDC) |
| `@epicscrum/ui` | `1.0.1` | `epicscrum/ui` (Public) | Published (OIDC) |
| `@epicscrum/document-capture` | `1.2.0` | `epicscrum/document-capture` (Public) | Published (OIDC) |
| `@epicscrum/omnivision-document-scanner` | `1.0.0` | `epicscrum/OmniVision-AI` (Private) | Published (OIDC) |

---

## 1. Suite Design System (`EpicScrum/design-system/`)

**Specification:** [DESIGN.md](../../design-system/DESIGN.md) · [EPIC-DES-001](../../design-system/EPIC-DES-001-google-stitch-workflow.md)

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-DES-001` | Suite Design Constitution & Google Stitch Workflow | Phase 2 | P0 | **Ready (v2.0, 2026-12-11)** | Stitch is the design studio, never the source. Next: **Subtask 0 explore test** (T1–T7) using `DESIGN.md` v2.0.0-rc.1 + 6 Invoice-Manager screenshots; then seed the master project. |
| `EPIC-DES-002` | `@epicscrum/design-canon` Source-of-Truth Package | Phase 2 | P0 | **Draft (2026-12-11)** | `DESIGN.md` + `tokens.json` → generated `theme.css` + Tailwind v3 preset + `archetypes.json` + `icons.json`, with zero-diff parity tests against Invoice-Manager. Gated by DES-001 T1/T4 and Invoice-Manager `EPIC-SUITE-001` Subtask A. |
| `EPIC-UI-002` | DataTableEngine Totals Row & User Column Ordering (drag headers, persisted, default order) | Phase 3 | P2 | **Backlog (2026-12-11)** | Spec in Invoice-Manager `.agents/docs/epics/EPIC-ui-002-…`. Build in `@epicscrum/ui` after `EPIC-UI-001` extraction; needs `@dnd-kit` approval. |
| `EPIC-TPL-001` | New-App Template (Next.js + canon preset + ui + wizard-kit + codesentry + e2e-harness + agent-framework) | Phase 3 | P1 | **Placeholder** | Scope after DES-002 ships; complements `templates/new-module`. |

---

## 2. `@epicscrum/agent-framework`

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-AF-001` | Core Package Scaffold, Schemas & Safe Coexistence Engine | Phase 2 | P0 | **Done (`v1.0.1`)** | Dual ESM/CJS/types; `DISPATCH.json` & 7-topology Zod schemas; Managed Marker Block updater for `AGENTS.md`. |
| `EPIC-AF-002` | Interactive `init`, `switch` & 7 Topology Adapters | Phase 2 | P0 | **Done (`v1.0.1`)** | `init`, `switch`, `sync` CLI commands; `.agents/managed/agent-framework/` isolation. |
| `EPIC-AF-003` | Binary Loop Validator & Worktree/Claim-Lock Engine | Phase 2 | P0 | **In Progress (`v1.1.2` fix)** | `validate --loop=1\|2` done; `v1.1.2` fixed scoped `npx @epicscrum/codesentry scan` invocation; worktree/claim-lock engine superseded by `EPIC-AF-006`. |
| `EPIC-AF-004` | Publish to Public npm & Release-to-PR Automation | Phase 3 | P1 | **In Progress** | Public npm OIDC publish done; `reusable-notify-consumers.yml` & `reusable-ecosystem-sync-pr.yml` created in `EpicScrum`; remaining: wire `ECOSYSTEM_DISPATCH_TOKEN` & consumer triggers. |
| `EPIC-AF-005` | Live Documentation MCP Provisioning for Coding-Agent Harnesses | Phase 3 | P1 | **Done (2026-12-22)** | Spec: [EPIC-AF-005](../EPIC-AF-005-docs-mcp-provisioning.md) (PR #1 `e7e3082`, PR #2 `6082b2e`, published as `@epicscrum/agent-framework@1.1.1` / `v1.1.1` `7031294`, 147 tests pass; closed via owner waiver with no `DISPATCH.json`). `init`/`switch`/`sync` merge allowlisted docs MCP servers (Gemini Docs, Claude Code Docs scoped to `claude-code`, Claude Platform Docs, opt-in Context7) into `.mcp.json`, `.agents/mcp_config.json` (Antigravity CLI), `.gemini/settings.json` (legacy Gemini CLI), `.codex/config.toml`; ownership in `.epicscrum/sync-manifest.json`; "consult docs first" rules + `CLAUDE.md` → `@AGENTS.md` import; `validate` `docs_mcp` check. |
| `EPIC-AF-006` | `v2.0.0` Core: A2A-Inspired Claims, Tamper-Checked Validator, Solo Quick-Claim & Release Hardening | Phase 3 | P0 | **Done (`v2.0.0`, 2026-12-23)** | Spec: [EPIC-AF-006](../EPIC-AF-006-v2-core-claims-handoff-and-gates.md) · Design: [agent-framework-v2-design.md](../agent-framework-v2-design.md). PR #3 (`5aa82fe`), PR #4 (`7803eb0`), tag `v2.0.0` published via OIDC (run `51185164272`, 439 tests pass, `zod >=3.25.28 <5`). |
| `EPIC-AF-007` | `v2.1.0`: Frontmatter Markdown Backlog, Auto-Generated `00-EPIC-index.md`, GitHub Projects v2 Sync & Cross-Repo Upstream CLI | Phase 3 | P1 | **Queued** | Depends on `EPIC-AF-006`. Strict YAML frontmatter subset in `EPIC-*.md`/`SPRINT-*.md`; `backlog index --write`, `backlog check`, `backlog migrate-index`, `backlog push\|pull`, `backlog upstream`. |
| `EPIC-AF-008` | `v2.2.0`: Mode 5 Disjoint-Glob Swarm Runner, Serialized Merge Queue & Harness Quota Telemetry | Phase 3 | P2 | **Queued** | Depends on `EPIC-AF-006`. Sharded worktree runner with read/write disjointness checks, 2-failure/20% circuit breaker, and native quota hooks where exposed. |

---

## 3. `@epicscrum/codesentry`

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-CS-001` | Rebrand `@colin/codesentry` → `@epicscrum/codesentry` | Phase 2 | P0 | **Done (`v3.0.0`)** | Rebranded to `@epicscrum/codesentry`; 8 rule categories, 20 rules, `health --strict` aligned. |
| `EPIC-CS-002` | Adopt Managed-Block `sync` & Publish `v3.0.0` to Public npm | Phase 2 | P0 | **Done (`v3.0.0`)** | `.agents/managed/codesentry/` + `AGENTS.md` Managed Marker Block upsert; published via OIDC. |
| `EPIC-CS-003` | Shared Rule-Pack Expansion (`pom_scope_bypass`, POPIA & `tenant-and-compliance`) | Phase 3 | P1 | **Queued** | Add `structure.pom_scope_bypass`, POPIA/PII static checks, and `tenant-and-compliance` skill. |
| `EPIC-CS-004` | `modern-web-guidance` + `wcag-ui-craft` Skills & `modernWeb` Rules | Phase 3 | P1 | **Queued** | Vendor `modern-web-guidance` + author `wcag-ui-craft` skill + `modernWeb` static rule pack. |
| `EPIC-CS-005` | `nextjs-react-perf` & `ts-resilience-contracts` Skills + Plugin Bridges | Phase 3 | P1 | **Queued** | Author `nextjs-react-perf` and `ts-resilience-contracts` skills + plugin adapter briefs. |
| `EPIC-CS-006` | Phase 4 Security Gate: Attack-Surface Manifest & 18 Static Security Rules | Phase 3 | P0 | **Done (`v3.2.0`)** | Implemented in `epicscrum/codesentry` (`3.2.0`, `0cf7580`) per [phase4-security-gate-spec.md](../phase4-security-gate-spec.md): emits `attack-surface-manifest.json` (`--manifest`) and enforces all 18 static security rules (40 loaded rules, 0 drift; 23/23 tests pass). Tagged `v3.2.0`, pushed, and published to npm via OIDC. Follow-up: replace `examples/invoice-manager-reference/` with a generic example. |

---

## 4. `@epicscrum/testing` & `@epicscrum/e2e-harness`

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-E2E-001` | Extract `@epicscrum/e2e-harness` (`e2e-select`, Lanes, Guard, Seeder, Faker) | Phase 2 | P0 | **Done (`v1.2.0`)** | 3-tier selector, Pools + Lanes, run-guard, seeder contract, deterministic ZA faker, multi-pass CI isolation. `v1.1.0` added 4-branch model, `branch-guard`, `preflight`, and non-vacuous gates; `v1.2.0` added parameterised `./gmail-inbox` QA sign-up email helper (16/16 tests). |
| `EPIC-TST-001` | `@epicscrum/testing` Scaffold (`./vitest`, `./playwright`, `./fixtures`) | Phase 2 | P0 | **Done (`v1.0.1`)** | `createFakeFirestore`, `BasePage` POM, `waitForDoubleAnchor`, `toggleDarkClassInPlace`. |
| `EPIC-TST-002` | Full Tier A (`≤15m`) & Tier B (`≤30m`) Seeded Stratified Runner | Phase 2 | P0 | **Queued** | Port seeded stratified sampler (`--seed`), Brand Sync toggler, and Loop 1 scoped runner into `@epicscrum/testing`. |
| `EPIC-TST-003` | Epic-Grouped Evidence Bundles (`00-viewport-sweep/`, `run-manifest.json`, `index.html`) | Phase 2 | P0 | **Queued** | Port structured HTML report + console/4xx gate into `@epicscrum/testing`. |
| `EPIC-TST-004` | Tiered Dummy Data & Adversarial Boundary Fixtures (`./fixtures`) | Phase 2 | P1 | **Done (`v1.0.1`)** | `BASELINE_SA_FIXTURE` + `LONG_OVERFLOW`, `SYMBOLS_AND_ESCAPE`, `MATH_BOUNDARY` published. |
| `EPIC-E2E-002` | Visual Manifest `data-visual-id` Localhost Capture, Dev-Only Handshake & Opt-In `VisualJudge` Plugin | Phase 3 | P1 | **Queued** | Depends on `EPIC-AF-006`. Deterministic Playwright frame capture reusing dev server (`NODE_ENV === "development"` `/__epicscrum_dev_id` SHA check) + opt-in `VisualJudge` interface (seeded fixtures only; explicit missing-key status). |

---

## 5. Extracted App Infrastructure Modules (Published `v1.0.1`)

| Package | Epic ID | Title | Status | Remaining Enhancements |
| :--- | :--- | :--- | :--- | :--- |
| `@epicscrum/address-input` | `EPIC-ADDR-001` | Google Places (New) Essentials Adapter & Normaliser | **Done (`v1.0.1`)** | Optional `./react` UI subpath (`AddressAutocompleteInput`, `BusinessLookupInput`). |
| `@epicscrum/sa-utils` | `EPIC-SA-001` | SA Dates, ZAR Currency, SARS VAT201, E.164 Phone, `stripUndefinedDeep` | **Done (`v1.0.1`)** | Keep SA public holiday table updated for `2028+`. |
| `@epicscrum/firebase-tenancy` | `EPIC-FT-001` | RBAC Permissions, Tenant Scope, Rate Limiter, Turnstile, MX Guard | **Done (`v1.0.1`)** | Optional Firestore Admin/Client bootstrap helpers. |
| `@epicscrum/wizard-kit` | `EPIC-WK-001` | Wizard Contracts, Field Wash, `useFieldWash`, `focusFirstInvalid` | **Done (`v1.0.1`)** | Optional generic `<UnifiedWizardConductor />` shell component. |
| `@epicscrum/document-engine` | `EPIC-DE-001` | PDF Filenames, Print Helper & `PdfHeaderIdentity` (`./pdf`) | **Done (`v1.0.1`)** | Extract generic A4 canvas & ULE 9-section layout primitives. |
| `@epicscrum/email-kit` | `EPIC-EM-001` | Outlook/Gmail-Safe Email Shell & `./render` | **Done (`v1.0.1`)** | Add standard notice/CTA template presets. |
| `@epicscrum/offline-sync` | `EPIC-OS-001` | Network Gate, GPS Pin Capture & Service Worker Wake-Up | **Done (`v1.0.1`)** | Extract generic IndexedDB store wrapper (`offline-db.client.ts`). |
| `@epicscrum/ui` | `EPIC-UI-001` | Detent Primitives & Tour Popover Placement | **Done (`v1.0.1`)** | Extract `<DataTableEngine />`, `<TourEngine />`, and `<DataRequestForm />` (POPIA). |

---

## 6. `@epicscrum/document-capture`

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-DC-001` | Documentation, Contract Tests & Governance Onboarding | Phase 2 | P1 | **Done (`v1.1.0`)** | `README.md`, Vitest suite (`tests/document-capture.test.ts`, `tests/retry-backoff.test.ts`), and ESM `smoke` check shipped. |
| `EPIC-DC-002` | Schema-Aware Preflight Hints & Client Quality Gate | Phase 2 | P1 | **Done (`v1.2.0`)** | `src/preflight.ts` shipped in `v1.1.0`; `computeFilesSha256Hex` and `src/retry-backoff.ts` shipped in `v1.2.0` (7/7 tests pass, consumer-specific JSDoc comments softened at `f819bff`). |
| `EPIC-DC-003` | Auto-Crop, Multi-Page PDF Splitting & Offline Queue | Phase 3 | P2 | **Queued** | Perspective/edge crop, PDF page splitting, and IndexedDB offline resilience (`@epicscrum/offline-sync`). |

---

## 7. `OmniVision-AI` + `@epicscrum/omnivision-document-scanner`

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-OV-001` | Harden `@epicscrum/omnivision-document-scanner` (`./mock`, Correlation, RFC-7807) | Phase 2 | P0 | **In Progress** | Package `v1.0.0` published + OIDC workflow added; remaining: `./mock` test stub, `x-correlation-id`, RFC-7807 errors, Vitest suite. |
| `EPIC-OV-002` | `BILL_SPLITTER` Scan Mode & Receipt Schema | Phase 2 | P1 | **Queued** | Implement `BILL_SPLITTER` extraction mode + 30-day retention policy. |
| `EPIC-OV-003` | `BUILDING_INSPECTION` Scan Mode | Phase 3 | P2 | **Queued** | Defect, material, crack analysis, and temporal delta extraction (for `HomeInvestor`). |
| `EPIC-OV-004` | `HOME_INVENTORY` Scan Mode | Phase 3 | P2 | **Queued** | Serial number OCR, make/model detection, condition grading, proof-of-ownership schema. |

---

## 8. `@epicscrum/scan-bridge` (Hardware & Physical Capture Bridge)

**Specification:** [hardware-capture-specification.md](../hardware-capture-specification.md)

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-SB-001` | Package Scaffold, Printable A4 Fiducial Mat & `<50KB` 4-Corner Homography Engine | Phase 2 | P1 | **Queued** | Dual ESM/CJS package; printable A4 matte fiducial PDF; `<50KB` JS/WASM corner detection & 4-point perspective unwarp. |
| `EPIC-SB-002` | `DesktopWebcamAdapter` & `HotFolderAdapter` | Phase 2 | P1 | **Queued** | UVC `getUserMedia` at 2K/4K + hand-exit auto-shutter; `showDirectoryPicker()` polling watcher. |
| `EPIC-SB-003` | `MobileFieldMatAdapter` & Publish `v1.0.0` to Public npm | Phase 2 | P1 | **Queued** | PWA rear camera `facingMode: "environment"`, live green corner-lock overlay, 15°–20° tilt deskew. |
| `EPIC-SB-004` | Pilot Integration & Hardware Telemetry (`Invoice-Manager` + `BillSplitter`) | Phase 3 | P2 | **Queued** | Track OCR first-pass success rate & capture latency across pilot hardware. |
