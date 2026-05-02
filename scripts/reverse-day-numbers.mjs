/**
 * Maps numbered assets `N.ext` → `(187 - N).ext` for N = 1..186
 * (swap chronological invert: old day-slot 1 becomes file 186, etc.)
 *
 * Run: node scripts/reverse-day-numbers.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(__dirname, "..", "assets");
const MAX_DAY = 186;
const NUM_RE = /^(\d{1,3})\.(.+)$/;

function main() {
  if (!fs.existsSync(ASSETS)) {
    console.error(`Missing folder: ${ASSETS}`);
    process.exit(1);
  }

  const entries = fs.readdirSync(ASSETS, { withFileTypes: true });
  const numbered = [];
  for (const ent of entries) {
    if (!ent.isFile()) continue;
    const m = ent.name.match(NUM_RE);
    if (!m) continue;
    const n = parseInt(m[1], 10);
    if (n < 1 || n > MAX_DAY) continue;
    numbered.push({ name: ent.name, n, ext: m[2], full: path.join(ASSETS, ent.name) });
  }

  if (numbered.length === 0) {
    console.log("No files matching N.ext (1–186) found. Nothing to do.");
    return;
  }

  const tempPrefix = ".__rev_";
  for (const f of numbered) {
    const tmp = path.join(ASSETS, `${tempPrefix}${f.n}.${f.ext}`);
    fs.renameSync(f.full, tmp);
    f.tmp = tmp;
  }

  for (const f of numbered) {
    const newN = MAX_DAY + 1 - f.n;
    const target = path.join(ASSETS, `${newN}.${f.ext}`);
    if (fs.existsSync(target) && path.resolve(target) !== path.resolve(f.tmp)) {
      fs.rmSync(target);
    }
    fs.renameSync(f.tmp, target);
    console.log(`${f.name}  →  ${newN}.${f.ext}`);
  }

  console.log(`Done. ${numbered.length} file(s) remapped in ${ASSETS}`);
}

main();
