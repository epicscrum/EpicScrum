# Applications Roadmap & Initial Backlogs (5 Apps)

**Status:** Groomed (`2026-12-07`)  
**Original Baseline:** `2026-11-17`  
**Schema:** [epic-backlog-schema.md](../epic-backlog-schema.md)  
**Module Dependencies:** [modules-roadmap-and-backlog.md](./modules-roadmap-and-backlog.md)

---

## 1. `Invoice-Manager` (Primary Pilot App — Production Rollout & Unbundling)

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-INV-101` | Unbundle `codesentry/` → Adopt `@epicscrum/codesentry` (`v3.0.0`) | Phase 2 | P0 | **Queued** | Remove embedded `codesentry/` engine; keep thin `codesentry.config.mjs` + Managed Marker Block in `AGENTS.md`. |
| `EPIC-INV-102` | Adopt `@epicscrum/e2e-harness` & `@epicscrum/testing` | Phase 2 | P0 | **In Progress** | Adopting `@epicscrum/e2e-harness@^1.0.1` + `@epicscrum/address-input@^1.0.1`; next: adopt `@epicscrum/testing@^1.0.1` and remove `packages/epicscrum-*`. |
| `EPIC-INV-103` | Adopt `@epicscrum/agent-framework` (`dual-agent-loop`) | Phase 2 | P0 | **Queued** | Migrate `.agents/10-backlog-ai.md`, `DISPATCH.json`, and worktree scripts to `@epicscrum/agent-framework@^1.0.1`. |
| `EPIC-INV-104` | Wire `@epicscrum/omnivision-document-scanner` & Standardized `ecosystem:sync` | Phase 2 | P1 | **Queued** | Use `EpicScrum/templates/scripts/sync-ecosystem-packages.mjs` + `reusable-ecosystem-sync-pr.yml` + `*-contract.test.ts` gates. |
| `EPIC-INV-105` | Production Rollout Readiness & Staging → Main Tier B Gate | Phase 2 | P0 | **In Progress** | Run full Tier B release sweep (`≤30m`), prune sandbox data, and roll out to users. |
| `EPIC-INV-106` | Unbundle Shared Utilities (`sa-utils`, `firebase-tenancy`, `wizard-kit`, `document-engine`, `email-kit`, `offline-sync`, `ui`) | Phase 2 | P1 | **Queued** | Replace internal copies in `src/lib/` and `src/components/` with the published `v1.0.1` `@epicscrum/*` packages. |

---

## 2. `BillSplitter` (Secondary Pilot App — Mobile-First Module Testbed)

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-BS-001` | Ecosystem Governance & Testing Onboarding | Phase 2 | P1 | **Queued** | Install `@epicscrum/codesentry`, `@epicscrum/e2e-harness`, `@epicscrum/testing`, `@epicscrum/agent-framework`, and `ecosystem:sync`. |
| `EPIC-BS-002` | Migrate Scanner to `@epicscrum/document-capture` + `@epicscrum/omnivision-document-scanner` | Phase 2 | P1 | **Queued** | Replace `"file:../OmniVision-AI/packages/bill-scanner"` with public `@epicscrum/*` packages (`BILL_SPLITTER` mode) + contract tests. |
| `EPIC-BS-003` | Mobile-First UX Polish & Table Capture Speed | Phase 2 | P2 | **Queued** | Optimize mobile camera-to-split flow (`<15s`), verified via `@epicscrum/testing` mobile viewport & adversarial fixtures. |

---

## 3. `ContactManager` (Suite App — POPIA Team CRM & Journalism Directory)

*Existing codebase at `ColinCullis/ContactManager` (Private — pending transfer to `epicscrum`).*

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-CM-001` | Transfer & Onboard Full `@epicscrum/*` Stack + `DESIGN.md` / Stitch | Phase 2 | P0 | **Queued** | Transfer repo (Private), align UI via `EPIC-DES-001` (Stitch + `DESIGN.md`), install `@epicscrum/codesentry`, `firebase-tenancy`, `wizard-kit`, `address-input`, `testing`, `ecosystem:sync`. |
| `EPIC-CM-002` | Core Comprehensive Contact Schema, POPIA Consent & Indexing | Phase 2 | P0 | **Queued** | Zod-validated contact schema (Name, Industry, Role, Organisation, Press-Readiness, POPIA consent/retention) + indexed search. |
| `EPIC-CM-003` | Use-Case View Presets & Standard CRM Workflows | Phase 2 | P1 | **Queued** | Selectable view presets (*Journalism / Newsmakers*, *Lead Prospecting*, *General CRM*), interaction notes, reminders, vCard/CSV import-export. |
| `EPIC-CM-004` | Cross-Tenant Permissioned Directory & 4-Mode Sharing Engine | Phase 3 | P1 | **Queued** | Industry discovery index (availability metadata without PII), access requests, 4 tenant policies (`NO_SHARING`, `ALL_SHARING`, `PER_RECORD_SHARING`, `ONE_FOR_ONE_SHARING`). |
| `EPIC-CM-005` | Business Card & Press-Kit Capture (`document-capture` + `omnivision-document-scanner`) | Phase 3 | P2 | **Queued** | Scan business cards / press releases into validated Contact records. |

---

## 4. `HomeInvestor` (Suite App — Property Maintenance Planning)

*Existing codebase at `ColinCullis/HomeInvestor` (Private — pending transfer to `epicscrum`).*

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-HI-001` | Transfer & Onboard `@epicscrum/*` Governance, Tenancy & `DESIGN.md` / Stitch | Phase 2 | P1 | **Queued** | Transfer repo (Private), align UI via `EPIC-DES-001` (Stitch + `DESIGN.md`), adopt `codesentry`, `firebase-tenancy`, `sa-utils`, `ecosystem:sync`. |
| `EPIC-HI-002` | Field Maintenance Offline Capture (`@epicscrum/offline-sync` + `@epicscrum/document-capture`) | Phase 2 | P1 | **Queued** | Wire GPS pinning, network-quality upload gate, and staged inspection photo capture. |
| `EPIC-HI-003` | Work Orders & Inspection Reports (`@epicscrum/wizard-kit` + `@epicscrum/document-engine` + `BUILDING_INSPECTION`) | Phase 3 | P2 | **Queued** | Standardize maintenance wizards, PDF inspection reports, and OmniVision `BUILDING_INSPECTION` mode. |

---

## 5. `Home-Investor-Auth-Gatekeeper` (Suite App — Auth Launch Portal)

*Existing codebase at `ColinCullis/Home-Investor-Auth-Gatekeeper` (Private — pending transfer to `epicscrum`).*

| Epic ID | Title | Phase | Priority | Status | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-AG-001` | Transfer & Onboard `@epicscrum/firebase-tenancy` + `@epicscrum/codesentry` + `DESIGN.md` | Phase 2 | P1 | **Queued** | Transfer repo (Private), align auth screens with `DESIGN.md` (`EPIC-DES-001`), adopt `firebase-tenancy` Turnstile/MX/rate-limit guards & `codesentry`. |
