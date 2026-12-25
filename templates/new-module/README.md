# @epicscrum/REPLACE_ME

> Template-generated package scaffold. Replace this section with a one-paragraph
> description of what this package does and why it exists.

This README is written for **both human and AI developers**. Keep it accurate —
agents resolving dependencies or wiring integrations will read it before reading
source code.

## When to use this package

- Describe the specific problem this package solves.
- List the consumers or workflows it is designed for.

## When NOT to use this package

- Note overlapping packages or built-in alternatives that should be preferred instead.
- Call out scenarios this package explicitly does not support.

## Install

This package publishes dual ESM/CJS builds with type declarations.

**Applications** (exact-pin the version — apps should control upgrades deliberately):

```sh
npm install --save-exact @epicscrum/REPLACE_ME
```

**Libraries** (use a semver-range `peerDependencies` entry so consumers control the
resolved version):

```json
{
  "peerDependencies": {
    "@epicscrum/REPLACE_ME": "^1.0.0"
  }
}
```

## Public API

Document the exported entry points here, e.g.:

```ts
import { REPLACE_ME } from "@epicscrum/REPLACE_ME";
```

| Export | Description |
| --- | --- |
| `REPLACE_ME` | Describe what this exports. |

## Constraints

- Node.js `>=20.0.0`.
- List any runtime assumptions, side effects, or unsupported environments.

## License

`REPLACE_ME` — set this to `MIT` (or your chosen license) before publishing, and
update the `license` field in `package.json` to match. `package.json` intentionally
ships with a placeholder so a package is never published with an incorrect license
by accident.

## Verification

Run these before opening a PR or publishing:

```sh
npm run typecheck
npm run test
npm run build
npm run smoke
```

`smoke` verifies that both the ESM and CJS builds in `dist/` load cleanly —
this is what `publish.yml` runs before `npm publish`.

## Related docs

- [Package selection guide](../../docs/package-selection-guide.md) — how to decide
  whether a new package belongs in this ecosystem and how to name/scope it.
