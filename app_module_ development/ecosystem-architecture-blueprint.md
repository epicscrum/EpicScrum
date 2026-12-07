# Ecosystem Architecture Blueprint — Phase 1 Scoping

**Status:** Ratified via `/grill-me` Architecture Interview  
**Date:** 2026-11-17  
**Scope:** Architecture Blueprint, Portfolio Classification, Language Matrix & Phased Roadmap (No source code modified in Phase 1)

---

## 1. Architectural Decisions Summary

| Decision Area | Ratified Choice | Rationale |
| :--- | :--- | :--- |
| **Topology** | **Multi-repo** + `@epicscrum/*` npm registry + versioned HTTP/REST APIs | Preserves existing per-repo Git/worktree & AI agent workflows while eliminating copy-paste drift. |
| **Registry & Visibility** | **Public `@epicscrum/*` on `npmjs.com`** | Zero auth friction in CI and Firebase App Hosting builds; server-side secrets, prompts, and model keys stay inside hosted APIs. |
| **Integration Pattern** | **Dual-Pattern** (Libraries as npm packages; AI/stateful engines as `/api/v1/*` services + thin npm SDK) | Keeps stateless UI/CLI/utility code fast and local, while isolating AI models, quotas, and secrets behind versioned HTTP boundaries. |
| **Language Strategy** | **TypeScript-first** in Phase 1 + **Language-agnostic contracts** (OpenAPI / JSON Schema) | Maximizes velocity across existing Next.js/Node.js repos today while keeping the door open for Python/Go/Rust microservices later. |
| **Update Propagation** | **SemVer + Contract-Gated Sync** (`ecosystem:sync` + `*-contract.test.ts` + `tsc` + `vitest`) | Prevents upstream module updates from silently breaking consumer apps while automating version bumps. |
| **Phase 1 Exit Criteria** | **Architecture Blueprint Only** | Align on boundaries, contracts, and phased rollout before executing extractions in Phase 2+. |

---

## 2. Portfolio Classification: Applications vs. Modules

Based on inspection of `C:\Users\colin\Github` and product ownership:

### 2.1 Applications (Consumers)
Applications own user-facing workflows, domain state (Firestore), authentication, and business-specific UI. They **consume** modules and never duplicate module internals.

| Repository | Current State on Disk | Role in Ecosystem |
| :--- | :--- | :--- |
| `Invoice-Manager` | Next.js 15 / React 19 / Firebase; embeds `codesentry/`, consumes `@epicscrum/document-capture`, has `scripts/sync-ecosystem-packages.mjs`. | **Primary Pilot App** |
| `BillSplitter` | Next.js / Firebase App Hosting app. | **Secondary Pilot App** (proves cross-app reuse) |
| `ContactManager` | Empty scaffold (`ContactManager/ContactManager`). | **Pilot App** (clean-slate consumer for shared modules) |

### 2.2 Modules (Producers)
Modules do one or a few things well, own zero app-specific business state, and expose a versioned public contract (npm package exports and/or `/api/v1/*` HTTP endpoints).

| Capability / Repo | Current State on Disk | Target Module Form | Target Artifact(s) |
| :--- | :--- | :--- | :--- |
| **Document Capture** (`document-capture`) | Standalone TS package (`@epicscrum/document-capture` `v1.0.0`, `"access": "public"`). | **Library Module** (npm) | `@epicscrum/document-capture` |
| **CodeSentry** (`CodeSentry-Skills` + `Invoice-Manager/codesentry/`) | `CodeSentry-Skills` (`@colin/codesentry` `v2.2.0`) + embedded copy in `Invoice-Manager/codesentry/`. | **CLI / Dev-Tooling Module** (npm) | `@epicscrum/codesentry` (unified under `@epicscrum/*`, app-local `codesentry.config.mjs` only) |
| **OmniVision AI** (`OmniVision-AI`) | Next.js + Firebase app with `/api/v1/scan` and `/api/v1/embed/token`; `packages/` dir is empty. | **Hosted AI Service + Thin Client SDK** | Hosted `/api/v1/*` API + `@epicscrum/omnivision-client` (types, Zod schemas, typed fetch wrapper) |

### 2.3 Retired / Out of Scope
- **`PaymentsZA`:** Legacy predecessor to `Invoice-Manager` — **retired / not needed** in the new ecosystem.
- **`Document Scanner`:** Empty folder on disk — consolidate under `document-capture` / `OmniVision-AI` rather than creating a separate repo.
- **`agent_cross_repo_scratchpad`:** Coordination artifact only, not a runtime app or module.

---

## 3. Industry Best-Practice Architecture

### 3.1 The Dual-Pattern Boundary Rule
Use this rule to decide whether a new capability should be an **npm Library** or a **Hosted API + SDK**:

1. **Publish as an `@epicscrum/*` npm Library when:**
   - The code is stateless, deterministic, or runs in the browser / build-time / CLI (e.g., `document-capture`, `codesentry`, shared UI primitives, formatters, Zod schemas).
   - It needs zero secret keys or centralized rate-limiting.
   - Note: Because `@epicscrum/*` packages are **public on npm**, **never** include proprietary prompts, API keys, tenant data, or internal URLs inside any npm package.

2. **Deploy as a Hosted `/api/v1/*` Service + Thin `@epicscrum/*-client` SDK when:**
   - The module holds secrets, LLM/Vision prompts, model routing, or billing/quota metering (e.g., `OmniVision-AI`).
   - The module may later move to a different language/runtime (e.g., Python) without forcing consumer apps to change anything other than SDK version.
   - The service must enforce OpenAPI / JSON Schema contracts at the HTTP boundary and use additive versioning (`/api/v1/*` -> `/api/v2/*` for breaking changes).

### 3.2 Contract-Gated SemVer Propagation
To ensure updating a module safely updates all apps using it:
1. **Producer CI (Module Repo):** Run unit tests + build + `npm pack` dry-run; publish SemVer (`patch` / `minor` / `major`) to npm.
2. **Consumer Sync (`Invoice-Manager`, `BillSplitter`, `ContactManager`):**
   - Run `npm run ecosystem:sync -- --install` (standardize `scripts/sync-ecosystem-packages.mjs` across all apps).
   - Gate every bump on:
     1. Consumer-driven contract tests (`*-contract.test.ts`) verifying the app's expected inputs/outputs against the module.
     2. `tsc --noEmit` (type compatibility).
     3. App unit tests (`vitest run`).
   - If any gate fails, `ecosystem:sync` automatically reverts `package.json` and exits non-zero.
3. **Automation (Phase 3):** Trigger a GitHub Action (`repository_dispatch` or scheduled PR workflow) when a module publishes a new SemVer tag so consumer apps receive automated, test-verified update PRs.

### 3.3 Observability, Security & Architecture Mapping Standards
1. **Archify Ecosystem Maps (`docs/reference/architecture-maps/`):** All apps (and multi-stage modules like `OmniVision-AI` and `@epicscrum/agent-framework`) maintain `.ir.json` + `.html` Archify maps modeling **external module edges** (client SDKs, `/api/v1/*` calls, tenant `business_id` / JWT propagation, and storage custody). Maps regenerate during the post-epic Docs sweep whenever routes, collections, or `@epicscrum/*` module edges change.
2. **Cross-Boundary Correlation & RFC-7807 Errors:** Every cross-module HTTP call carries `x-correlation-id`, `app_id`, and `business_id`; hosted APIs return RFC-7807 Problem Details including the correlation ID.
3. **Deterministic Test Stubs (`./mock`):** Hosted-service SDKs (e.g., `@epicscrum/omnivision-client/mock`) ship a typed mock/stub adapter for fast, zero-cost Vitest & Playwright Tier A/B runs, reserving live API calls for a dedicated `@live-smoke` check.
4. **Public-npm Pre-Publish Gate:** Every `@epicscrum/*` publish runs `npm pack --dry-run` + a secret/PII scan on the tarball contents in CI so `.env`, prompts, or customer data never leak.
5. **Automated `CHANGELOG.md` & Upstream Lesson Promotion:** Modules use Conventional Commits to generate `CHANGELOG.md` migration notes. Lessons discovered in any app that affect shared rules, testing, or SDKs are promoted upstream into `@epicscrum/codesentry`, `@epicscrum/testing`, or `@epicscrum/agent-framework` so all apps inherit them via `ecosystem:sync`.

---

## 4. Language & Runtime Decision Matrix

Phase 1 is **TypeScript-first**, governed by strict boundary contracts (Zod + OpenAPI/JSON Schema) so any module can be swapped to another language later if workload demands it.

| Module Category | Phase 1 Language | When to Introduce Another Language (Future) |
| :--- | :--- | :--- |
| **UI Components, Client Pipelines, SDKs** (`document-capture`, `omnivision-client`) | **TypeScript** (ESM + CJS + `.d.ts`) | Stay TypeScript — native to Next.js / React consumers. |
| **Developer Tooling, AST & Governance CLIs** (`codesentry`) | **TypeScript / Node.js** | Stay TypeScript/Node — runs directly in JS/TS app CI and Husky hooks; consider **Rust/Go** only if scanning latency exceeds CI budgets on very large monorepos. |
| **AI / Vision / OCR / Document Intelligence** (`OmniVision-AI`) | **TypeScript** (Next.js `/api/v1/*` + Gemini API) | Introduce **Python (FastAPI)** behind `/api/v1/*` only if you add local/open-weight CV models, PyTorch, OpenCV, PaddleOCR, or heavy PDF/layout ML pipelines. |
| **High-Throughput Financial / Cryptographic / PDF Engines** | **TypeScript** | Introduce **Go or Rust** behind an HTTP/gRPC service only when CPU-bound latency or memory limits become a measured bottleneck. |

---

## 5. Phased Implementation Roadmap

### Phase 1: Architecture Blueprint (Current — Complete)
- [x] Ratify topology, public `@epicscrum/*` npm strategy, dual-pattern boundaries, language matrix, and contract-gated sync.
- [x] Classify existing `C:\Users\colin\Github` repos into Apps, Modules, and Retired/Out-of-Scope.

### Phase 2: Pilot Extraction & Deduplication (Next)
1. **Unify CodeSentry (`@epicscrum/codesentry`):**
   - Rename/publish `@colin/codesentry` (`CodeSentry-Skills`) as `@epicscrum/codesentry`.
   - Remove the duplicated `codesentry/` engine from `Invoice-Manager`, leaving only `codesentry.config.mjs` + devDependency on `@epicscrum/codesentry`.
2. **Extract OmniVision Client SDK (`@epicscrum/omnivision-client`):**
   - Populate `OmniVision-AI/packages/omnivision-client` with Zod request/response schemas and typed `/api/v1/scan` & `/api/v1/embed/token` client wrappers; publish to npm.
3. **Prove Cross-App Consumption:**
   - Wire `Invoice-Manager` and `BillSplitter` to `@epicscrum/codesentry` and `@epicscrum/omnivision-client` with `*-contract.test.ts` gates.
   - Standardize `npm run ecosystem:sync` across `Invoice-Manager`, `BillSplitter`, and `ContactManager`.

### Phase 3: Automation & Ecosystem Scaling
1. **Release-to-PR Automation:** GitHub Actions workflow on `@epicscrum/*` publish to open contract-tested PRs in consumer apps.
2. **Onboard `ContactManager`:** Bootstrap `ContactManager` using `@epicscrum/codesentry`, `@epicscrum/document-capture`, and `@epicscrum/omnivision-client` from day one.
3. **New Module Template:** Create a lightweight template repo/generator with dual ESM/CJS build, Vitest, SemVer release, and OpenAPI/Zod contract scaffolding.

---

## 6. Dependency & Platform Upgrade Policy (Three-Lane Cadence)

To keep underlying runtimes and frameworks (Node.js, Firebase, Next.js, React, Playwright) secure and performant without disrupting active app rollouts:

### 6.1 Runtime Decoupling Law
- **Modules target the Ecosystem Floor:** `@epicscrum/*` packages declare broad `engines` and `peerDependencies` ranges (e.g., `node >= 20`, `react >= 18`, `zod ^3.25`). A module release must **never** force a runtime or framework upgrade on a consumer app.
- **Apps own deterministic locks:** Every repo pins `.nvmrc` (Node **Active LTS** only), `engines.node`, and `package-lock.json` (CI always runs `npm ci`).

### 6.2 Three-Lane Update Schedule

| Lane | Scope | Cadence / Trigger | Required Gate |
| :--- | :--- | :--- | :--- |
| **Lane 1: Security Hotfixes** | Critical/High CVEs (`npm audit` / Dependabot) | **Immediate** (24–48h, isolated patch branch) | `tsc` + Vitest + Tier A Gate |
| **Lane 2: `@epicscrum/*` Modules** | Internal packages via `ecosystem:sync` | **Continuous** per module SemVer release | `*-contract.test.ts` + `tsc` + Vitest |
| **Lane 3: Platform & Runtimes** | Node LTS, Firebase SDK, Next.js, React, Playwright | **Dedicated Maintenance Window** (quarterly, or right *after* a major rollout—never mid-Epic) | Dedicated Chore Epic + **Tier B Full Gate (≤30 min)** + Staging soak |

### 6.3 Bottom-Up Platform Upgrade Order
1. **Modules First:** Widen CI matrix in `@epicscrum/*` modules to support both current and target LTS versions.
2. **Testbed App Second (`BillSplitter`):** Validate real Next.js/Firebase/Playwright compatibility in a low-risk app.
3. **Production Apps Last (`Invoice-Manager`, `ContactManager`):** Execute as a dedicated Chore Epic on a clean `develop` branch post-release, gated by Tier B.
