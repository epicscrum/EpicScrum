import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);

async function checkEsm() {
  const esmIndex = path.join(rootDir, "dist/esm/index.js");
  await import(`file://${esmIndex}`);
}

function checkCjs() {
  const cjsIndex = path.join(rootDir, "dist/cjs/index.js");
  require(cjsIndex);
}

await checkEsm();
checkCjs();

console.log("smoke: ESM + CJS dist builds load cleanly");
