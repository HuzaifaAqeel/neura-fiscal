// Crawl every route in lib/content.json against a running build, then check
// every unique internal href found on those pages.
// Usage: node scripts/check-routes.mjs [baseUrl]     (default http://localhost:3000)
//        BASE_URL=https://example.com node scripts/check-routes.mjs
// Exits nonzero if any route is not 200 or any internal href is not 200.
import { readFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const siteDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] || process.env.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const pages = JSON.parse(readFileSync(join(siteDir, "lib/content.json"), "utf8"));
const routes = pages.map((p) => p.route);
const CONCURRENCY = Number(process.env.CHECK_CONCURRENCY || 8);

async function fetchPath(path, { body = false } = {}) {
  try {
    const res = await fetch(base + path, { redirect: "manual", headers: { accept: "text/html,*/*" } });
    // A redirect is reported, not silently followed: published routes should answer 200.
    return { path, status: res.status, location: res.headers.get("location"), html: body && res.ok ? await res.text() : "" };
  } catch (err) {
    return { path, status: 0, error: err.cause?.code || err.message, html: "" };
  }
}

async function mapLimit(items, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (next < items.length) { const i = next++; out[i] = await fn(items[i]); }
    }),
  );
  return out;
}

/** Internal paths from href attributes; skips external, mailto/tel, anchors and assets handled the same way. */
function internalHrefs(html, fromRoute) {
  const found = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    const raw = (m[1] ?? m[2] ?? "").trim();
    if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    let url;
    try { url = new URL(raw, base + fromRoute); } catch { continue; }
    if (url.origin !== new URL(base).origin) continue; // external links are not this check's job
    found.add(url.pathname + url.search);
  }
  return found;
}

console.log(`Checking ${routes.length} routes at ${base} ...`);
const results = await mapLimit(routes, (r) => fetchPath(r, { body: true }));
if (results.every((r) => r.status === 0)) {
  console.error(`Could not reach ${base} at all (${results[0].error}). Start the build first, e.g. npm run build && npm start`);
  process.exit(2);
}
const badRoutes = results.filter((r) => r.status !== 200);

const hrefFrom = new Map(); // internal path -> first page that linked to it
for (const r of results)
  for (const h of internalHrefs(r.html, r.path)) if (!hrefFrom.has(h)) hrefFrom.set(h, r.path);

const known = new Map(results.map((r) => [r.path, r]));
const toCheck = [...hrefFrom.keys()].filter((h) => !known.has(h.split("?")[0]) || h.includes("?"));
const hrefResults = await mapLimit(toCheck, (h) => fetchPath(h));
const badHrefs = [
  ...hrefResults.filter((r) => r.status !== 200),
  ...[...hrefFrom.keys()]
    .filter((h) => !h.includes("?") && known.has(h) && known.get(h).status !== 200)
    .map((h) => known.get(h)),
];

const line = (r) => `  ${r.status || "ERR"} ${r.path}${r.location ? ` -> ${r.location}` : ""}${r.error ? ` (${r.error})` : ""}`;
console.log(`routes: ${routes.length - badRoutes.length}/${routes.length} returned 200`);
if (badRoutes.length) console.log(`non-200 routes (${badRoutes.length}):\n${badRoutes.map(line).join("\n")}`);
console.log(`internal hrefs: ${hrefFrom.size} unique, ${hrefFrom.size - badHrefs.length} returned 200`);
if (badHrefs.length)
  console.log(`broken internal hrefs (${badHrefs.length}):\n${badHrefs.map((r) => `${line(r)}   linked from ${hrefFrom.get(r.path) ?? "?"}`).join("\n")}`);

const unlinked = routes.filter((r) => r !== "/" && !hrefFrom.has(r));
if (unlinked.length) console.log(`note: ${unlinked.length} published route(s) linked from no crawled page: ${unlinked.join(", ")}`);

if (badRoutes.length || badHrefs.length) { console.error("FAIL"); process.exit(1); }
console.log("OK: all routes and internal hrefs returned 200");
