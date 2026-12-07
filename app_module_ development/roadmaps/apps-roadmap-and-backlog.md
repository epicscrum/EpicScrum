# Applications Roadmap & Initial Backlogs (3 Apps)

**Status:** Initial Backlog Ready for Execution  
**Date:** 2026-11-17  
**Schema:** [epic-backlog-schema.md](../epic-backlog-schema.md)  
**Module Dependencies:** [modules-roadmap-and-backlog.md](./modules-roadmap-and-backlog.md)

---

## 1. `Invoice-Manager` (Primary Pilot App — Production Rollout & Unbundling)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-INV-101` | Unbundle `codesentry/` → Adopt `@epicscrum/codesentry` | Phase 2 | P0 | `EPIC-CS-002` | Remove embedded `codesentry/` engine; keep thin `codesentry.config.mjs` + Managed Marker Block in `AGENTS.md`. |
| `EPIC-INV-102` | Unbundle Testing Harness → Adopt `@epicscrum/testing` | Phase 2 | P0 | `EPIC-TST-003`, `EPIC-TST-004` | Replace custom `e2e-select.mjs` / `BasePage` / mock helpers with `@epicscrum/testing`; enable Tier A (≤15m) & Tier B (≤30m) gates + Epic folders. |
| `EPIC-INV-103` | Adopt `@epicscrum/agent-framework` (`dual-agent-loop`) | Phase 2 | P0 | `EPIC-AF-003` | Migrate `.agents/10-backlog-ai.md`, `DISPATCH.json`, and worktree scripts to `@epicscrum/agent-framework`. |
| `EPIC-INV-104` | Wire `@epicscrum/omnivision-client` & Standardized `ecosystem:sync` | Phase 2 | P1 | `EPIC-OV-001`, `EPIC-DC-002` | Consume `@epicscrum/omnivision-client` (`TAX_INVOICE` mode) with `*-contract.test.ts` gates. |
| `EPIC-INV-105` | Production Rollout Readiness & Staging → Main Tier B Gate | Phase 2 | P0 | `EPIC-INV-101`..`104` | Run full Tier B release sweep (`≤30m`), prune sandbox data, complete remaining pipeline polish, and roll out to users. |

---

## 2. `BillSplitter` (Secondary Pilot App — Mobile-First Module Testbed)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-BS-001` | Ecosystem Governance & Testing Onboarding | Phase 2 | P1 | `EPIC-CS-002`, `EPIC-TST-003`, `EPIC-AF-002` | Install `@epicscrum/codesentry`, `@epicscrum/testing`, `@epicscrum/agent-framework` (`human-single-ai` or `dual-agent-loop`), and `ecosystem:sync`. |
| `EPIC-BS-002` | Migrate Scanner to `@epicscrum/document-capture` + `@epicscrum/omnivision-client` | Phase 2 | P1 | `EPIC-OV-002`, `EPIC-DC-002` | Replace GitHub Packages `@colincullis/omnivision-bill-scanner` with public `@epicscrum/document-capture` + `@epicscrum/omnivision-client` (`BILL_SPLITTER` mode) + contract tests. |
| `EPIC-BS-003` | Mobile-First UX Polish & Table Capture Speed | Phase 2 | P2 | `EPIC-BS-002` | Optimize mobile camera-to-split flow (<15s from photo to assigned items), verified via `@epicscrum/testing` mobile viewport & adversarial receipt fixtures. |

---

## 3. `ContactManager` (New Pilot App — POPIA Team CRM & Journalism Directory)

| Epic ID | Title | Phase | Priority | Depends On | Key Deliverables |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `EPIC-CM-001` | Bootstrap Next.js + Firebase App with Full `@epicscrum/*` Stack | Phase 2 | P0 | `EPIC-CS-002`, `EPIC-TST-003`, `EPIC-AF-002` | Initialize `ContactManager` with `README.md`, Firestore multi-tenant isolation, `@epicscrum/codesentry`, `@epicscrum/testing`, `@epicscrum/agent-framework`, and `ecosystem:sync`. |
| `EPIC-CM-002` | Core Comprehensive Contact Schema, POPIA Consent & Indexing | Phase 2 | P0 | `EPIC-CM-001` | Zod-validated contact schema (Name, Industry, Role, Organisation, Press-Readiness score, POPIA consent/source/retention metadata) + indexed search. |
| `EPIC-CM-003` | Use-Case View Presets & Standard CRM Workflows | Phase 2 | P1 | `EPIC-CM-002` | Selectable view presets (*Journalism / Newsmakers*, *Lead Prospecting*, *General CRM*), interaction notes, follow-up reminders, vCard/CSV import-export, and duplicate detection. |
| `EPIC-CM-004` | Cross-Tenant Permissioned Directory & 4-Mode Sharing Engine | Phase 3 | P1 | `EPIC-CM-002` | Industry discovery index (exposing availability metadata without PII), access-request workflow, and 4 tenant policies (`NO_SHARING`, `ALL_SHARING`, `PER_RECORD_SHARING`, `ONE_FOR_ONE_SHARING`). |
| `EPIC-CM-005` | Business Card & Press-Kit Capture (`document-capture` + `omnivision-client`) | Phase 3 | P2 | `EPIC-OV-001`, `EPIC-DC-002`, `EPIC-CM-002` | Scan business cards / press releases into validated Contact records via `@epicscrum/document-capture` + `@epicscrum/omnivision-client`. |
