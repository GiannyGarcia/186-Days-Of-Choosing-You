/**
 * Renames every image in assets/ to {1..N}.{ext} ordered by file modification time.
 * Oldest mtime → day 1, next → day 2, … (up to 186).
 *
 * Run from project root:  node scripts/rename-assets-by-mtime.mjs
 *
 * Set newest-first:      $env:NEWEST_FIRST="1"; node scripts/rename-assets-by-mtime.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(__dirname, "..", "assets");
const MAX_DAYS = 186;
const IMAGE_RE = /\.(jpe?g|png|heic|webp|gif)$/i;
const SKIP_NAMES = new Set(["piano.mp3", ".DS_Store", "Thumbs.db"]);

function main() {
  if (!fs.existsSync(ASSETS)) {
    console.error(`Missing folder: ${ASSETS}`);
    process.exit(1);
  }

  const newestFirst = process.env.NEWEST_FIRST === "1" || process.env.NEWEST_FIRST === "true";

  const entries = fs.readdirSync(ASSETS, { withFileTypes: true });
  const files = [];
  for (const ent of entries) {
    if (!ent.isFile()) continue;
    if (SKIP_NAMES.has(ent.name)) continue;
    if (!IMAGE_RE.test(ent.name)) continue;
    const full = path.join(ASSETS, ent.name);
    const st = fs.statSync(full);
    files.push({ full, name: ent.name, mtimeMs: st.mtimeMs, ext: path.extname(ent.name).toLowerCase() });
  }

  if (files.length === 0) {
    console.log("No image files found in assets/. Nothing to do.");
    return;
  }

  files.sort((a, b) => (newestFirst ? b.mtimeMs - a.mtimeMs : a.mtimeMs - b.mtimeMs));

  const slice = files.slice(0, MAX_DAYS);
  if (files.length > MAX_DAYS) {
    console.warn(`Warning: ${files.length} images found; only the first ${MAX_DAYS} (by date) will be renamed.`);
  }

  const tempPrefix = ".__renumber_";
  for (let i = 0; i < slice.length; i += 1) {
    const t = path.join(ASSETS, `${tempPrefix}${String(i).padStart(4, "0")}${slice[i].ext}`);
    fs.renameSync(slice[i].full, t);
    slice[i].full = t;
  }

  for (let i = 0; i < slice.length; i += 1) {
    const day = i + 1;
    const target = path.join(ASSETS, `${day}${slice[i].ext}`);
    if (fs.existsSync(target) && path.resolve(target) !== path.resolve(slice[i].full)) {
      fs.rmSync(target);
    }
    fs.renameSync(slice[i].full, target);
    console.log(`${slice[i].name}  →  ${day}${slice[i].ext}  (mtime order${newestFirst ? ", newest first" : ", oldest first"})`);
  }

  console.log(`Done. ${slice.length} file(s) in ${ASSETS}`);
}

main();
