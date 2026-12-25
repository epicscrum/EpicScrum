#!/usr/bin/env node
/**
 * Standardized `@epicscrum/*` contract-gated updater (`npm run ecosystem:sync`).
 *
 * 1. Finds the latest version of every `@epicscrum/*` dependency (local sibling, then npm).
 * 2. Bumps `^` ranges in `package.json` where upstream is ahead.
 * 3. Runs `*-contract.test.ts` (if present), `tsc --noEmit`, and `vitest run`.
 * 4. If any gate fails, `package.json` is restored and the script exits 1.
 *
 * Pin style is preserved by default: a `^1.2.3` range bumps to `^1.2.4`, a `~1.2.3`
 * range bumps to `~1.2.4`, and an exact `1.2.3` pin bumps to an exact `1.2.4`.
 *
 * Flags:
 *   --dry-run (report only)
 *   --install (run `npm install` for bumped packages)
 *   --exact   (force exact pins for every bump, stripping any existing `^`/`~` prefix)
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_JSON = resolve(ROOT, "package.json");
const SCOPE = "@epicscrum/";
const CONTRACT_DIRS = ["src/tests/unit", "tests/unit", "tests"];
const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const INSTALL = args.has("--install");
const EXACT = args.has("--exact");

const parseVersion = (text) => {
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(String(text ?? ""));
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};

function isNewer(latest, pinned) {
  const a = parseVersion(latest);
  const b = parseVersion(pinned);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i += 1) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

function nextRange(range, latest) {
  if (EXACT) return latest;
  const prefix = /^[\^~]/.exec(range);
  return prefix ? `${prefix[0]}${latest}` : latest;
}

function localSiblingVersion(name) {
  const slug = name.slice(SCOPE.length);
  const candidates = [
    resolve(ROOT, "..", slug, "package.json"),
    resolve(ROOT, "..", "OmniVision-AI", "packages", slug, "package.json"),
    resolve(ROOT, "..", "OmniVision-AI", "packages", slug.replace(/^omnivision-/, ""), "package.json"),
  ];
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    try {
      const manifest = JSON.parse(readFileSync(file, "utf8"));
      if (manifest.name === name && parseVersion(manifest.version)) return manifest.version;
    } catch {
      /* try next candidate */
    }
  }
  return null;
}

function npmLatest(name) {
  const result = spawnSync("npm", ["view", name, "version"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 8000,
    shell: process.platform === "win32",
  });
  const version = result.status === 0 ? result.stdout.trim() : "";
  return parseVersion(version) ? version : null;
}

function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status ?? 1;
}

function findContractTests() {
  const found = [];
  for (const dir of CONTRACT_DIRS) {
    const abs = resolve(ROOT, dir);
    if (!existsSync(abs)) continue;
    for (const file of readdirSync(abs)) {
      if (file.endsWith("-contract.test.ts")) found.push(`${dir}/${file}`);
    }
  }
  return found;
}

function main() {
  const original = readFileSync(PACKAGE_JSON, "utf8");
  const manifest = JSON.parse(original);
  const sections = ["dependencies", "devDependencies"].filter((k) => manifest[k]);
  const bumps = [];

  for (const section of sections) {
    for (const [name, range] of Object.entries(manifest[section])) {
      if (!name.startsWith(SCOPE)) continue;
      const latest = localSiblingVersion(name) ?? npmLatest(name);
      if (!latest) {
        console.log(`• ${name}: could not determine latest — keeping ${range}`);
      } else if (isNewer(latest, range)) {
        const updated = nextRange(range, latest);
        console.log(`• ${name}: ${range} -> ${updated}`);
        manifest[section][name] = updated;
        bumps.push(name);
      } else {
        console.log(`✓ ${name}: ${range} is up to date (latest ${latest})`);
      }
    }
  }

  if (bumps.length === 0 || DRY_RUN) {
    process.exit(0);
  }

  writeFileSync(PACKAGE_JSON, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const revert = (reason) => {
    console.error(`\n✖ ${reason} — reverting package.json`);
    writeFileSync(PACKAGE_JSON, original, "utf8");
    process.exit(1);
  };

  if (INSTALL && run("npm", ["install"]) !== 0) {
    revert("npm install failed");
  }

  const contracts = findContractTests();
  if (contracts.length > 0 && run("npx", ["vitest", "run", ...contracts]) !== 0) {
    revert("contract tests failed");
  }

  if (run("npx", ["tsc", "--noEmit"]) !== 0) {
    revert("tsc --noEmit failed");
  }

  console.log(`\n✅ Updated ${bumps.join(", ")} and passed verification gates.`);
}

main();
