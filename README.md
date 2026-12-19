# EpicScrum — Ecosystem Governance, Templates & Release-to-PR Automation

Central governance, architecture blueprints, standardized `ecosystem:sync` tooling, New Module Template, and reusable GitHub Actions workflows for the **`epicscrum`** organization.

---

## Published `@epicscrum/*` Modules

| Package | Repository | Purpose |
| :--- | :--- | :--- |
| `@epicscrum/address-input` | [epicscrum/address-input](https://github.com/epicscrum/address-input) | Essentials-only Google Places (New) adapter, SA/international normaliser & Zod contracts |
| `@epicscrum/e2e-harness` | [epicscrum/e2e-harness](https://github.com/epicscrum/e2e-harness) | 3-tier Playwright E2E selector, Pools + Lanes sandbox harness & CI templates |
| `@epicscrum/codesentry` | [epicscrum/codesentry](https://github.com/epicscrum/codesentry) | Managed-Block governance, 9 Quality Pillars & 20 static-analysis rules |
| `@epicscrum/agent-framework` | [epicscrum/agent-framework](https://github.com/epicscrum/agent-framework) | 7-topology workflow orchestrator, `DISPATCH.json` schemas & binary loop validator |
| `@epicscrum/document-capture` | [epicscrum/document-capture](https://github.com/epicscrum/document-capture) | Client-side HEIC normalisation, staged capture queue & SHA-256 fingerprinting |
| `@epicscrum/omnivision-document-scanner` | `epicscrum/OmniVision-AI` *(Private)* | Stateless document scanner widget & typed client for OmniVision-AI |
| `@epicscrum/sa-utils` | [epicscrum/sa-utils](https://github.com/epicscrum/sa-utils) | SA dates (`DD MMM YYYY`), ZAR currency, SARS VAT201 calendar, E.164 phones, `stripUndefinedDeep` |
| `@epicscrum/firebase-tenancy` | [epicscrum/firebase-tenancy](https://github.com/epicscrum/firebase-tenancy) | Multi-tenant RBAC, tenant-isolation assertions, Firestore rate limiter, Turnstile & MX guard |
| `@epicscrum/wizard-kit` | [epicscrum/wizard-kit](https://github.com/epicscrum/wizard-kit) | Multi-step wizard contracts, Red/Grey/Green field-wash state machine & `focusFirstInvalid` |
| `@epicscrum/document-engine` | [epicscrum/document-engine](https://github.com/epicscrum/document-engine) | PDF filename builders, browser element print helper & `@react-pdf/renderer` header identity |
| `@epicscrum/email-kit` | [epicscrum/email-kit](https://github.com/epicscrum/email-kit) | Outlook/Gmail-safe React email shell components & server HTML renderer |
| `@epicscrum/offline-sync` | [epicscrum/offline-sync](https://github.com/epicscrum/offline-sync) | Network-quality upload gate, GPS pin capture & Service Worker Background Sync wake-up |

---

## Architecture, Design & Specifications

- [Suite Design Constitution (`DESIGN.md`)](design-system/DESIGN.md)
- [`EPIC-DES-001`: Google Stitch Suite Design Workflow](design-system/EPIC-DES-001-google-stitch-workflow.md)
- [`EPIC-DES-002`: `@epicscrum/design-canon` Source-of-Truth Package](design-system/EPIC-DES-002-design-canon-package.md)
- [Ecosystem Architecture Blueprint](app_module_%20development/ecosystem-architecture-blueprint.md)
- [Functional Scoping: Apps & Modules](app_module_%20development/functional-scoping-apps-and-modules.md)
- [Agent Framework Spec](app_module_%20development/agent-framework-spec.md)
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
