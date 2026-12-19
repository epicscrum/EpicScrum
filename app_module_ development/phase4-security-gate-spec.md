# Phase 4 Two-Layer Security Gate & CodeSentry Security Rule Pack Spec

**Status:** Ratified (Pending Implementation in `@epicscrum/codesentry`)  
**Date:** 2026-12-19  
**Source:** `Invoice-Manager` pre-Phase-4 read-only dual-repo security audit (`Invoice-Manager` + `OmniVision-AI`)  
**Applies To:** All `EpicScrum` suite applications (`Invoice-Manager`, `OmniVision-AI`, `ContactManager`, `BillSplitter`, `HomeInvestor`, `Home-Investor-Auth-Gatekeeper`) and `@epicscrum/codesentry`  
**Companion Documents:**
- [agent-framework-spec.md](./agent-framework-spec.md)
- [testing-playwright-spec.md](./testing-playwright-spec.md)
- [ecosystem-architecture-blueprint.md](./ecosystem-architecture-blueprint.md)
- [roadmaps/modules-roadmap-and-backlog.md](./roadmaps/modules-roadmap-and-backlog.md)

> **Naming Note:** The source handoff refers to this rule pack as "CodeSentry v2" (the second-generation security rule set). In the published ecosystem, `@epicscrum/codesentry` is already on the `3.x` engine line (`v3.1.0` local / `v3.0.0` baseline in the roadmap), so these rules and the attack-surface manifest ship as a `3.x` minor/major expansion tracked under `EPIC-CS-006`.

---

## 1. Two-Layer Security Gate Architecture

Every application runs a repeatable, two-layer security gate prior to `develop` → `main` promotion:

1. **Layer 1 — Deterministic (`@epicscrum/codesentry`, every commit / build):**
   - Executes fast, zero-flakiness static checks covering the 18 security rules below.
   - Emits a machine-readable **attack-surface manifest** enumerating every externally reachable entry point and sensitive primitive so nothing escapes manual or AI review.
   - Fails immediately on any `P0` or `P1` blocker rule violation (exit code non-zero).

2. **Layer 2 — Adversarial (Phase 4, before `develop` → `main`):**
   - Runs read-only `security-audit` and `firebase-security-rules-auditor` skills **consuming CodeSentry's generated attack-surface manifest** so zero entry points are overlooked.
   - Evaluates cross-repo boundaries (e.g., `Invoice-Manager` ↔ `OmniVision-AI` embed/API auth, webhooks, secret separation).
   - Grades every finding as `P0`, `P1`, or `P2` with exact file/line evidence and the smallest effective fix.
   - **Release Blocker Law:** Promotion from `develop` → `main` is blocked until **all `P0` and `P1` findings are closed**.

---

## 2. Attack-Surface Manifest Contract

Layer 1 (`codesentry scan --manifest` or configured equivalent in `@epicscrum/codesentry`) emits a JSON manifest (`attack-surface-manifest.json`) with the following top-level sections:

| Field | Contents |
| :--- | :--- |
| `api_routes` | HTTP route handlers (`/api/**`) with path, methods, auth guard detected, and privilege indicators |
| `server_actions` | Every `export async function` inside `"use server";` modules, with guard status / allowlist match |
| `webhooks` | Inbound webhook endpoints, signature/verification calls, and downstream mutation targets |
| `crons` | Scheduled/drain endpoints, secret header checks, and concurrency/claim patterns |
| `firestore_rules_matches` | All `match` blocks and `allow` predicates in `firestore.rules` |
| `storage_rules_matches` | All `match` blocks and `allow` predicates in `storage.rules` |
| `crypto_and_secrets` | `process.env.*` secret references, JWT signing/verification sites, HMAC/hash helpers, and fallback literals |
| `signed_urls` | Signed URL / download token generators, TTL settings, and scoping predicates |

### Manifest Consumption Rules
- Layer 2 auditors must treat the manifest as the **minimum coverage checklist** — every entry must be accounted for in the audit report (reviewed / safe / finding ID).
- Attach the generated manifest to the Phase 4 release evidence bundle alongside the Tier B Playwright `run-manifest.json`.

---

## 3. Static Security Rules (18 Rules for `@epicscrum/codesentry` — `EPIC-CS-006`)

| # | Rule ID | Severity | What It Checks |
| :---: | :--- | :---: | :--- |
| 1 | `use-server-export-auth-required` | **P0 blocker** | Every `export async function` inside a `"use server";` file must call a verified session/token guard or appear in an explicit public allowlist. |
| 2 | `no-hardcoded-secret-or-cron-fallback` | **P1 blocker** | Flag `process.env.<SECRET> \|\| process.env.CRON_SECRET` and dev fallback literals (`dev-local-*`, `changeme`, `test-secret`), even when gated by `NODE_ENV !== "production"`. |
| 3 | `apphosting-secret-parity` | **P1 CI check** | Every server `process.env.*` secret name must be bound in `apphosting.yaml` or explicitly marked optional-fail-closed. |
| 4 | `no-embed-secret-for-admin-auth` | **P1 blocker** | Forbid embed JWT secrets in `/api/v1/admin/**` and `operator-session*`. |
| 5 | `firestore-issued-doc-status-guard` | **P1 rules lint** | Verify immutable issued-document guards protect line/VAT/date fields and prevent `status` downgrade out of `['Sent', 'Paid']`. |
| 6 | `storage-rules/write-with-request-resource` | **P1 rules lint** | Flag `allow write:` referencing `request.resource` (must split `create, update` vs `delete`). |
| 7 | `storage-rules/missing-size-gt-zero` | P2 rules lint | Flag `request.resource.size <` / `<=` without `> 0`. |
| 8 | `webhooks/billing-replay-guard` | P2 | Flag unconditional `billing_status` / `plan_tier` writes outside an `isNewest` / monotonic-timestamp guard. |
| 9 | `webhooks/strict-subaccount-check` | P2 | Flag truthy-guarded payment verification checks (`if (verified.currency && ...)`, `if (verified.subaccountCode && ...)`). |
| 10 | `firestore/doc-id-from-external` | P2 | Flag `.doc(<var>)` in webhook handlers/services lacking `/` and length guards. |
| 11 | `cron/missing-atomic-claim` | P2 | Flag batch cron drain loops querying `queued`/`pending` without a per-item transaction or `.create()` claim. |
| 12 | `public-serializer/denylist-block` & `prefix-allowlist-audit` | P2 | Block `payment_token`, `pin_attempts`, `pin_locked` and flag broad prefix allowlists (`business_`, `default_`, `enable_`, etc.) in logged-out serializers. |
| 13 | `cookie-maxage-seconds` | P2 | Flag `cookies.set(..., { maxAge: <expr> })` where `<expr>` references `Ms` / `expiresIn` or multiplies by `1000`. |
| 14 | `cookie-delete-matches-path` | P2 | Flag `cookies.delete(name)` when `cookies.set(name, ..., { path })` uses a non-root path. |
| 15 | `multipart-magic-byte-sniff` | P2 | Flag `formData()` upload handlers validating file type only via `file.type` / extension. |
| 16 | `no-raw-error-in-http-response` | P2 | Flag `toErrorMessage(err)` / `err.message` in 5xx HTTP responses. |
| 17 | `cors-no-wildcard-with-credentials` | P2 | Flag CORS helpers returning `Access-Control-Allow-Credentials: true` alongside `"*"` origin matching. |
| 18 | `firebase-verifyidtoken-check-revoked` | P2 | Require `verifyIdToken(token, true)` on privileged API routes. |

### Severity & Gate Enforcement
- **P0 blocker (Rule 1):** Hard failure on every commit, PR, and release gate.
- **P1 blocker / CI check / rules lint (Rules 2–6):** Hard failure before `develop` → `main` promotion; enforced in CI.
- **P2 rules lint / checks (Rules 7–18):** Reported as warnings/findings during normal builds and triaged in the Phase 4 adversarial review.

---

## 4. Phase 4 Release Gate Checklist (All Suite Repos)

Before any `develop` → `main` promotion:

1. **Run CodeSentry (Layer 1) & Attach Manifest:** Execute `@epicscrum/codesentry` with the Security Gate rule pack and attach the generated `attack-surface-manifest.json`.
2. **Run Adversarial Audit (Layer 2):** Perform a read-only `security-audit` + `firebase-security-rules-auditor` pass covering every manifest entry and all cross-repo boundaries. Confirm zero open `P0` or `P1` findings.
3. **Verify & Deploy Rules:** Confirm `npm run test:rules` (or `firebase deploy --dry-run` compile check) passes, and deploy updated Firestore/Storage rules to staging **before** running `test:e2e:full` / Tier B.
4. **Verify Secret Provisioning Parity:** Confirm every new secret is provisioned in **both** staging and production Secret Manager, granted via `apphosting:secrets:grantaccess`, and bound in `apphosting.yaml`.
5. **Verify Scheduler & Cron Jobs:** Confirm all Cloud Scheduler / external cron jobs target the correct GCP project, HTTP method, and current `CRON_SECRET`.
