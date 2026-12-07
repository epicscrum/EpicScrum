# Modules Roadmap & Initial Backlogs (6 Modules)

**Status:** Initial Backlog Ready for Execution  
**Date:** 2026-11-17  
**Schema:** [epic-backlog-schema.md](../epic-backlog-schema.md)

> **Sequencing Rule:** Foundation tooling modules (`@epicscrum/agent-framework`, `@epicscrum/codesentry`, `@epicscrum/testing`) are sequenced first so every subsequent module and app Epic runs inside the standardized binary validation loop.

---

## 1. `@epicscrum/agent-framework` (New Package — Extracted from `Invoice-Manager`)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-AF-001` | Core Package Scaffold, Schemas & Safe Coexistence Engine | Phase 2 | P0 | None | Dual ESM/CJS/CLI scaffold; `backlog.json`, `EPIC-*.md`, and `DISPATCH.json` Zod schemas; Managed Marker Block updater for `AGENTS.md` + `.epicscrum/sync-manifest.json` checksum guard. |
| `EPIC-AF-002` | Interactive `init`, `switch` & 7 Topology Adapters | Phase 2 | P0 | `EPIC-AF-001` | `npx @epicscrum/agent-framework init` & `switch`; templates for all 7 topologies (`human-only` → `ai-swarm-pipeline`); `.agents/managed/agent-framework/` isolation; Archify Docs-sweep trigger + upstream lesson promotion hook. |
| `EPIC-AF-003` | Binary Loop Validator & Worktree/Claim-Lock Engine | Phase 2 | P0 | `EPIC-AF-001` | `npx @epicscrum/agent-framework validate --loop=1|2` (exit-code 0 across `DISPATCH.json`, `allowed_files` diff, CodeSentry, `tsc`, Vitest, Playwright); `wt-epic-*` worktree + `claimed_by` lease lock. |
| `EPIC-AF-004` | Publish `v1.0.0` to Public npm & Release Automation | Phase 3 | P1 | `EPIC-AF-002`, `EPIC-AF-003` | Public `@epicscrum/agent-framework` on `npmjs.com`, `npm pack --dry-run` secret gate, Conventional Commits `CHANGELOG.md`, + GitHub Actions release-to-PR workflow. |

---

## 2. `@epicscrum/codesentry` (Unified from `CodeSentry-Skills`)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-CS-001` | Rebrand `@colin/codesentry` → `@epicscrum/codesentry` & Trim Scope | Phase 2 | P0 | None | Rename package to `@epicscrum/codesentry`; remove overlapping backlog/test orchestration; keep 9 Quality Pillars, 8 rule categories, and `codesentry.config.mjs` override model. |
| `EPIC-CS-002` | Adopt Managed-Block `sync` & Publish `v3.0.0` to Public npm | Phase 2 | P0 | `EPIC-CS-001`, `EPIC-AF-001` | Replace full-file `AGENTS.md`/`.agents/` overwrites with Managed Marker Blocks + `.agents/managed/codesentry/`; publish to `npmjs.com`. |
| `EPIC-CS-003` | Shared Rule-Pack Expansion (POM Scope, POPIA & `tenant-and-compliance` Skill) | Phase 3 | P1 | `EPIC-CS-002` | Add `structure.pom_scope_bypass`, POPIA/PII static checks, and `tenant-and-compliance` skill (`business_id` scoping, Zod backward-compatibility, SARS integer-cent math, POPIA) so all apps inherit via `ecosystem:sync`. |
| `EPIC-CS-004` | `modern-web-guidance` + `wcag-ui-craft` Skills & `modernWeb` Rules | Phase 3 | P1 | `EPIC-CS-002` | Vendor Apache-2.0 `GoogleChrome/modern-web-guidance` + author `wcag-ui-craft` skill into `.agents/managed/codesentry/skills/` (lazy-triggered) + add `modernWeb` static rule pack (`warn` → `error` opt-in). |
| `EPIC-CS-005` | `nextjs-react-perf` & `ts-resilience-contracts` Skills + Plugin Bridges | Phase 3 | P1 | `EPIC-CS-002` | Author `nextjs-react-perf` and `ts-resilience-contracts` skills; add lazy-loaded adapter briefs for installed `firebase`, `chrome-devtools-plugin`, and `gemini-api` skills so all agents share one baseline. |

---

## 3. `@epicscrum/testing` (New Package — Extracted from `Invoice-Manager`)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-TST-001` | Package Scaffold (`./vitest` + `./playwright`) & Vitest Contracts | Phase 2 | P0 | `EPIC-AF-001` | Unified `@epicscrum/testing` exports; typed server-action & hook mock-contract helpers (`Parameters<typeof fn>[0]`); port-allocation guard. |
| `EPIC-TST-002` | Playwright Harness (`BasePage` L49, L48, L42) & Loop 1 Scoped Runner | Phase 2 | P0 | `EPIC-TST-001` | Generic `BasePage` POM, Double-Anchor waits, in-place Dark Mode & Brand Sync toggler, and Loop 1 runner targeting only changed routes/files. |
| `EPIC-TST-003` | Tier A (≤15m) & Tier B (≤30m) Stratified Gate + Epic Folder Bundles | Phase 2 | P0 | `EPIC-TST-002` | Seeded stratified sampler (`--seed`), Epic-grouped output folders + `_releases/`, `run-manifest.json` console/4xx gate, and `index.html` report. |
| `EPIC-TST-004` | Tiered Dummy Data & Adversarial Boundary Fixtures (`./fixtures`) | Phase 2 | P1 | `EPIC-TST-002` | Baseline SA dataset + `LONG_OVERFLOW`, `SYMBOLS_AND_ESCAPE`, and `MATH_BOUNDARY` fixtures; publish `v1.0.0` to `npmjs.com`. |

---

## 4. `@epicscrum/document-capture` (`document-capture`)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-DC-001` | Documentation, Contract Tests & Governance Onboarding | Phase 2 | P1 | `EPIC-CS-002`, `EPIC-AF-002` | Author `README.md`, adopt `@epicscrum/codesentry` + `@epicscrum/agent-framework`, add Vitest suite for `normaliser.ts` & `staged-queue.ts`. |
| `EPIC-DC-002` | Schema-Aware Preflight Hints & Client Quality Gate | Phase 2 | P1 | `EPIC-DC-001` | Accept target OmniVision schema/mode hints; expose blur/lighting/page-count preflight checks before upload. |
| `EPIC-DC-003` | Auto-Crop, Multi-Page PDF Splitting & Offline Queue | Phase 3 | P2 | `EPIC-DC-002` | Perspective/edge crop, PDF page splitting into staged queue, and IndexedDB offline resilience. |

---

## 5. `OmniVision-AI` + `@epicscrum/omnivision-client`

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-OV-001` | Extract & Publish `@epicscrum/omnivision-client` (`v1.0.0`) | Phase 2 | P0 | `EPIC-CS-002` | Populate `packages/omnivision-client` with Zod request/response schemas, dynamic target-schema pass-through, `x-correlation-id` + RFC-7807 error handling, `./mock` test stub adapter, and typed `/api/v1/scan` & `/api/v1/embed/token` wrappers; publish to `npmjs.com`. |
| `EPIC-OV-002` | `BILL_SPLITTER` Scan Mode & Receipt Schema | Phase 2 | P1 | `EPIC-OV-001` | Implement `BILL_SPLITTER` extraction mode (line items, prices, service charge, discount, deposit, VAT extraction) + 30-day retention policy. |
| `EPIC-OV-003` | `BUILDING_INSPECTION` Scan Mode | Phase 3 | P2 | `EPIC-OV-001` | Implement defect, material, crack analysis, and temporal delta extraction schema & flow. |
| `EPIC-OV-004` | `HOME_INVENTORY` Scan Mode | Phase 3 | P2 | `EPIC-OV-001` | Implement serial number OCR, make/model detection, condition grading, and proof-of-ownership schema & flow. |


---

## 6. `@epicscrum/scan-bridge` (New Package — Hardware & Physical Capture Bridge)

**Specification:** [hardware-capture-specification.md](../hardware-capture-specification.md)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-SB-001` | Package Scaffold, Printable A4 Fiducial Mat Template & `<50KB` 4-Corner Homography Engine | Phase 2 | P1 | `EPIC-CS-002`, `EPIC-AF-002`, `EPIC-DC-001` | Dual ESM/CJS package scaffold under `@epicscrum/scan-bridge`; printable A4 matte fiducial PDF template (4 asymmetric ArUco corners + 80mm thermal slip guides); `<50KB` JS/WASM corner detection & 4-point perspective unwarp feeding `@epicscrum/document-capture`. |
| `EPIC-SB-002` | `DesktopWebcamAdapter` & `HotFolderAdapter` | Phase 2 | P1 | `EPIC-SB-001` | `DesktopWebcamAdapter` (UVC `getUserMedia` at 2K/4K + hand-exit auto-shutter for Option 1 Desk Rig) + `HotFolderAdapter` (`window.showDirectoryPicker()` polling watcher for Canon/HP/Epson flatbeds with `Processed/` archive). |
| `EPIC-SB-003` | `MobileFieldMatAdapter` & Publish `v1.0.0` to Public npm | Phase 2 | P1 | `EPIC-SB-001` | `MobileFieldMatAdapter` (PWA rear camera `facingMode: "environment"`, live green corner-lock overlay, 15°–20° tilt deskew, haptic lock feedback for Field Mat / Bakkie Clipboard) + publish `v1.0.0` to `npmjs.com`. |
| `EPIC-SB-004` | Pilot Integration & Hardware Telemetry (`Invoice-Manager` + `BillSplitter`) | Phase 3 | P2 | `EPIC-SB-002`, `EPIC-SB-003` | Integrate `@epicscrum/scan-bridge` into `Invoice-Manager` and `BillSplitter`; track OCR first-pass success rate (`flaggedForReview` delta) and capture latency across 20 Field Mats & 3–5 Option 1 Desk Rig prototypes. |
