# Functional Scoping: Initial Applications & Ecosystem Modules

**Status:** Scoped & Ready for Roadmap / Backlog Generation  
**Date:** 2026-11-17  
**Companion Document:** [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)

---

## 1. Initial Applications (3)

### 1.1 Invoice Manager (`Invoice-Manager`)
- **Primary Purpose:** Multi-tenant SaaS financial document engine for South African businesses (Quotes, Tax Invoices, Credit Notes, Delivery Notes, Statements) built on the Universal Layout Engine (ULE 9-Section Standard) and SARS VAT compliance.
- **Core Capabilities (In Place / In Pipeline):**
  - Strict `business_id` multi-tenant Firestore isolation, `DateGuard` timestamp normalization, integer-cent financial math (`ZAR.format()`).
  - Cascading configuration: Global Defaults → Business Master → Client Overrides → Document Specifics.
  - React-PDF rendering, templates, client directory, organisation settings, activity/audit tracking.
- **Phase 2+ Focus:**
  - **Delivery & Production Rollout:** Majority of core features are already in the pipeline; shift priority to hardening, user onboarding, and production rollout.
  - **Module Unbundling:** Replace embedded `codesentry/`, testing harness scripts, and backlog/dispatch scripts with `@epicscrum/codesentry`, `@epicscrum/testing`, `@epicscrum/agent-framework`, and `@epicscrum/omnivision-client`.

### 1.2 Contact Manager (`ContactManager`)
- **Primary Purpose:** Standalone, **POPIA-compliant** team CRM designed for organisations that manage high-value external contacts, with an initial flagship use case in **journalism & newsroom operations** (accessing newsmakers and spokespeople) while supporting standard CRM workflows (lead prospecting, follow-ups).
- **Core Capabilities (v1 Scope):**
  - **Comprehensive Schema + Use-Case Presets:** Rich underlying contact schema with user-selectable view presets (e.g., *Journalism / Press*, *Sales / Lead Prospecting*, *General CRM*) so users only see fields relevant to their workflow.
  - **Indexing & Search:** Fast indexing and filtering by **Name**, **Industry**, **Role**, **Organisation**, and **Press Readiness / Ability to Deal with the Press** (plus tags, groups, interaction notes, follow-up reminders).
  - **POPIA Governance:** Consent/source tracking, lawful-basis metadata, audit trail, and opt-out/retention controls.
  - **Import / Capture:** vCard / CSV import-export, duplicate detection, and business-card / press-release scanning via `@epicscrum/document-capture` + `@epicscrum/omnivision-client`.
  - **Cross-Tenant Permissioned Directory (Industry Exchange):**
    - Enables organisations in the same industry to discover that another tenant holds an updated record (e.g., an airline's new spokesperson) without exposing private contact details by default.
    - **Access Request Flow:** Discovering org sees *availability metadata* (Organisation + Role + freshness) and submits an access request to the owning org.
    - **Tenant Sharing Policies (4 Modes):**
      1. `NO_SHARING` — completely private; hidden from cross-tenant discovery.
      2. `ALL_SHARING` — open within approved industry/network peers.
      3. `PER_RECORD_SHARING` — owner approves/denies individual record requests.
      4. `ONE_FOR_ONE_SHARING` — reciprocal exchange (share a verified record to unlock a requested record).

### 1.3 Bill Splitter (`BillSplitter`)
- **Primary Purpose:** **Mobile-first, fast, high-UX** restaurant bill-splitting web app. Not a priority commercial product, but serves as the **live ecosystem testbed** for validating shared modules under real-world mobile UX constraints.
- **Core Capabilities:**
  - Collaborative session sharing via QR code or link (anyone can add participants/items; host controls removals & grouping).
  - Item assignment (individual or shared), participant grouping (couples/families), South African 15% VAT extraction (`subtotal - subtotal / 1.15`), proportional tip, optional Rand round-up, and `.png` summary export.
  - Receipt capture & line-item parsing via `@epicscrum/document-capture` + `@epicscrum/omnivision-client` (`BILL_SPLITTER` mode).
- **Phase 2+ Focus:**
  - Migrate from `@colincullis/omnivision-bill-scanner` (GitHub Packages) to public `@epicscrum/omnivision-client` + `@epicscrum/document-capture`.
  - Adopt `@epicscrum/codesentry`, `@epicscrum/testing`, and `@epicscrum/agent-framework`.

---

## 2. Initial Modules (3)

### 2.1 CodeSentry (`@epicscrum/codesentry`)
- **Source:** `CodeSentry-Skills` (currently `@colin/codesentry` v2.2.0) + rules currently embedded in `Invoice-Manager/codesentry/`.
- **Form:** Public npm CLI & programmatic package (`@epicscrum/codesentry`).
- **Core Scope:**
  - App-agnostic static analysis engine enforcing the **9 Quality Pillars** across 8 rule categories (`structure`, `schemas`, `typeSafety`, `designSystem`, `localization`, `utility`, `security`, `runtimeSafety`).
  - CLI: `init`, `sync`, `scan`, `health`, with thin app-local `codesentry.config.mjs` overrides and optional custom rule packs.
  - Clean separation from backlog/workflow orchestration (handled by `@epicscrum/agent-framework`) and test runners (handled by `@epicscrum/testing`).

### 2.2 OmniVision AI (`OmniVision-AI` API + `@epicscrum/omnivision-client`)
- **Source:** `OmniVision-AI` (hosted Next.js `/api/v1/*` service + empty `packages/` ready for SDK extraction).
- **Form:** Hosted multi-tenant REST API (`/api/v1/scan`, `/api/v1/embed/token`) + thin public npm SDK (`@epicscrum/omnivision-client`).
- **Core Scope:**
  - **Schema-Driven Extraction:** Consumer apps pass the **requested target schema / scan mode**; OmniVision extracts via its tiered Gemini Vision cascade (`gemini-3.8-flash` + fallback chain) and returns strictly Zod-validated JSON matching the client's contract (or `flaggedForReview: true`).
  - **Centralized Media Custody & Retention:** Tenant-isolated storage (`/tenants/{business_id}/documents/{doc_id}/...`) with mode-specific retention (e.g., 5–7 year SARS immutable retention for `TAX_INVOICE`, 30-day auto-purge for `BILL_SPLITTER`).
  - **Scan Mode Priority Order:**
    1. `TAX_INVOICE` (Invoice Manager — active)
    2. `BILL_SPLITTER` (Bill Splitter — next)
    3. `BUILDING_INSPECTION` (Roadmap)
    4. `HOME_INVENTORY` (Roadmap)
    *(Plus future `CONTACT_CARD` / press-kit extraction for Contact Manager as needed.)*

### 2.3 Document Capture (`@epicscrum/document-capture`)
- **Source:** `document-capture` (`@epicscrum/document-capture` v1.0.0).
- **Form:** Public npm client-side library.
- **Core Scope:**
  - Client-side pre-upload preparation pipeline maximizing OmniVision extraction success before bytes ever hit the API.
  - **Current:** HEIC normalisation, 1–5 page staged queue, `use-staged-capture.hook.ts`, client-side MIME/size validation, SHA-256 fingerprinting.
  - **Roadmap:** Formal `README.md`, schema-aware preflight hints (telling the user/camera what the target OmniVision schema requires), blur/lighting feedback, auto-crop/perspective correction, multi-page PDF splitting, and offline queue resilience.

---

## 3. Extracted Infrastructure Modules (2 — Currently in `Invoice-Manager`)

### 3.1 Vitest & Playwright Testing (`@epicscrum/testing`)
- **Form:** Single unified public npm package (`@epicscrum/testing`) exporting `./vitest` and `./playwright` subpaths + CLI runner.
- **Core Scope (Generalised from `Invoice-Manager`):**
  - **Vitest Harness (`./vitest`):** Server-action & React hook mock-contract helpers (`Parameters<typeof fn>[0]`), test-utils factories, standard setup.
  - **Playwright Harness (`./playwright`):** `BasePage` POM enforcement (L49), Double-Anchor wait helpers (L48), Hydration-aware navigation (L42), port-allocation guard (avoiding port collisions across IDEs/worktrees), and spider/preflight crawl utilities.
  - **Two-Stage Agent Loop Execution:**
    - **Loop 1 (Builder / Feature Loop):** Automatically scopes and runs Playwright/Vitest **only** for pages and files created or modified by the active change.
    - **Loop 2 (Gatekeeper / Merge-to-Develop):** Runs the **full** test suite and emits the structured evidence bundle matching the `Invoice-Manager` gate format:
      - `00-viewport-sweep/`
      - `workflows/`
      - `index.html`
      - `run-manifest.json`
  *(Note: Detailed specifications for the full bundle format will be incorporated during Phase 2 implementation.)*

### 3.2 Agent Framework & Binary Loop Validation (`@epicscrum/agent-framework`)
- **Full Specification:** [agent-framework-spec.md](./agent-framework-spec.md)
- **Form:** Public npm CLI & governance package (`@epicscrum/agent-framework`), independent of `@epicscrum/codesentry` (though it invokes `codesentry scan` as a validation gate).
- **Core Scope:**
  - **Environment-Agnostic Setup (`npx @epicscrum/agent-framework init`):** Prompts the user for their team/agent topology across 7 supported modes (`human-only`, `human-single-ai`, `dual-agent-loop`, `team-single-ai`, `team-multi-ai`, `ai-dual-session`, `ai-swarm-pipeline`) and installs matching adapters using the Safe Coexistence & Managed-Block Protocol.
  - **Upgradeable Workflow Switching (`npx @epicscrum/agent-framework switch`):** Apps can switch topologies as team or tooling circumstances change without altering existing Epics or binary gates.
  - **Backlog & Epic Lifecycle:** Standardized Epic markdown contract (`EPIC-XXX-[slug].md`), atomic subtask breakdown, `allowed_files` / `forbidden_touches` blast-radius bounds, and `DISPATCH.json` state machine (`QUEUED` → `CLAIMED` / `IN_PROGRESS` → `READY_FOR_AUDIT` → `COMPLETED` | `REVISE_REQUESTED`).
  - **Binary Loop Validation Gate:** A task/Epic can only flip to `COMPLETED` when all configured binary checks return **Exit Code `0`**:
    1. `DISPATCH.json` schema valid
    2. `git diff --name-only` strictly within `allowed_files`
    3. `@epicscrum/codesentry` scan clean (including any newly added security rules propagated via package update)
    4. `tsc --noEmit` clean
    5. `@epicscrum/testing` Vitest unit suite pass
    6. `@epicscrum/testing` Playwright Loop 1 (builder) / Loop 2 (full gate) pass
    7. Worktree clean & ready for merge

---

## 4. Next Step: Roadmap & Backlog Generation

With all 3 Apps and 5 Modules functionally scoped, the next step is to **define the `@epicscrum/agent-framework` Epic/Backlog schema** and generate the initial **Roadmaps & Backlogs** for each of the 8 repositories using that unified format.
