// Checks every businesses/*.json for the fields the page needs. Usage: npm run check
import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";

const dir = path.resolve("businesses");
const THEMES = ["ivory", "noir", "steel", "leather"];
let failed = false;

for (const f of (await readdir(dir)).filter((x) => x.endsWith(".json"))) {
  const errs = [], warns = [];
  let b;
  try { b = JSON.parse(await readFile(path.join(dir, f), "utf8")); }
  catch (e) { console.log(`✗ ${f}: invalid JSON (${e.message})`); failed = true; continue; }

  const slug = f.replace(/\.json$/, "");
  if (b.slug !== slug) errs.push(`slug "${b.slug}" should be "${slug}"`);
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) errs.push("file name must be lowercase letters, digits and dashes");
  if (!b.name) errs.push("name is missing");
  if (b.theme && !THEMES.includes(b.theme)) errs.push(`theme must be one of ${THEMES.join(", ")}`);
  if (!b.reviewUrl && !b.googlePlaceId) warns.push("no googlePlaceId/reviewUrl yet: the Post button will only copy");
  if (b.logo) { try { await access(path.join(path.resolve("."), b.logo)); } catch { errs.push(`logo not found: ${b.logo}`); } }
  const goods = [...(b.general?.good || []), ...(b.categories || []).flatMap((c) => c.good || [])];
  if (!goods.length) errs.push("needs at least one 'good' chip (general.good or categories[].good)");
  const ids = (b.categories || []).map((c) => c.id);
  if (new Set(ids).size !== ids.length) errs.push("category ids must be unique");
  for (const c of b.categories || []) if (!c.id || !c.label) errs.push("each category needs id and label");
  for (const s of goods.concat((b.general?.bad || []), (b.categories || []).flatMap((c) => c.bad || []))) {
    if (s.length > 40) warns.push(`chip "${s}" is long; keep chips under ~40 characters`);
    if (s.includes(",")) errs.push(`chip "${s}" has a comma; it breaks the "a, b and c" lists in drafts (use "and")`);
  }

  if (errs.length) failed = true;
  console.log(`${errs.length ? "✗" : "✓"} ${f}`);
  errs.forEach((e) => console.log(`    error: ${e}`));
  warns.forEach((w) => console.log(`    note:  ${w}`));
}
process.exit(failed ? 1 : 0);
