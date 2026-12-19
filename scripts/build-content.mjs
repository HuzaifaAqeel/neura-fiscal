// Build lib/content.json + lib/nav.json from the supplied Neura Fiscal package.
// Usage: node scripts/build-content.mjs   (env PACKAGE_DIR overrides the package path)
// Fails loudly (nonzero exit) on any missing file, missing route or legal-draft reference.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const siteDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = process.env.PACKAGE_DIR
  ? resolve(process.env.PACKAGE_DIR)
  : resolve(siteDir, "../package/Neura-Fiscal-Build");

function readJson(rel) {
  const p = join(pkg, rel);
  if (!existsSync(p)) throw new Error(`Missing package file: ${p}`);
  return JSON.parse(readFileSync(p, "utf8"));
}

const sitemap = readJson("04-WEBSITE-STRATEGY/Sitemap.json");
const megaMenu = readJson("04-WEBSITE-STRATEGY/Mega-menu.json");
const seo = readJson("09-SEO-AND-CONTENT-MARKETING/Page-SEO-Metadata.json");
const scenes = readJson("07-MOTION-AND-3D/Workflow-scenes.json");
const contentRoot = join(pkg, "05-WEBSITE-CONTENT");

/** Strip inline markdown to readable text, preserving the words verbatim. */
export function clean(s) {
  return s
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images -> alt text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links -> link text
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1") // reference links
    .replace(/(\*\*|__)(.+?)\1/g, "$2") // bold
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2") // italic *
    .replace(/(^|[^_\w])_([^_\n]+)_/g, "$1$2") // italic _
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\\([\\`*_{}[\]()#+\-.!|])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** A line made only of bold CTA labels and separators, e.g.
 *  "**Book a free consultation**   ·   **Explore our services**" or "**Discuss monthly bookkeeping**".
 *  Real prose that merely starts with a bold lead-in does NOT match (text remains outside the bold). */
function isCtaOnly(raw) {
  const t = raw.trim();
  if (!/\*\*[^*]+\*\*/.test(t)) return false;
  const rest = t.replace(/\*\*[^*]+\*\*/g, "").replace(/[\s·|/•—–:;,.()-]/g, "");
  return rest === "";
}

function parseMarkdown(md, route) {
  let h1 = "";
  const intro = [];
  const blocks = [];
  let current = null; // current block, or null while in the intro
  let para = []; // accumulated lines of the paragraph being read
  let inFence = false;

  const target = () => current;
  function flushPara() {
    if (!para.length) return;
    const raw = para.join(" ").trim();
    para = [];
    if (!raw || isCtaOnly(raw)) return;
    const text = clean(raw);
    if (!text) return;
    if (target()) current.paragraphs.push(text);
    else intro.push(text);
  }
  function addBullet(raw) {
    flushPara();
    if (isCtaOnly(raw)) return;
    const text = clean(raw);
    if (!text) return;
    if (!current) { intro.push(text); return; } // list before first ## : keep the words in the intro
    (current.bullets ??= []).push(text);
  }

  for (const line of md.replace(/\r\n?/g, "\n").split("\n")) {
    const t = line.trim();
    if (/^```/.test(t)) { flushPara(); inFence = !inFence; continue; }
    if (inFence) { if (t) para.push(t); continue; }
    if (!t) { flushPara(); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { flushPara(); continue; } // hr
    if (/^\[[^\]]+\]:\s*\S+/.test(t)) continue; // link reference definition

    let m;
    if ((m = t.match(/^#\s+(.+)$/))) {
      flushPara();
      if (!h1) h1 = clean(m[1]);
      else { current = { heading: clean(m[1]), paragraphs: [] }; blocks.push(current); }
      continue;
    }
    if ((m = t.match(/^#{2,6}\s+(.+)$/))) { // ## section (###+ also kept as its own block, never dropped)
      flushPara();
      current = { heading: clean(m[1].replace(/#+\s*$/, "")), paragraphs: [] };
      blocks.push(current);
      continue;
    }
    if (/^\|/.test(t)) { // table row
      flushPara();
      if (/^\|[\s:|-]+\|?$/.test(t)) continue; // separator row
      const cells = t.replace(/^\||\|$/g, "").split("|").map((c) => clean(c)).filter(Boolean);
      if (cells.length) addBullet(cells.join(" · "));
      continue;
    }
    if ((m = t.match(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.+)$/))) { addBullet(m[1]); continue; }
    para.push(t.replace(/^>\s?/, "")); // blockquote marker dropped, words kept
  }
  flushPara();
  if (!h1) throw new Error(`No # h1 in markdown for route ${route}`);
  return { h1, intro, blocks: blocks.filter((b) => b.heading || b.paragraphs.length || b.bullets?.length) };
}

const INDEX_ROUTES = new Set(["/services", "/industries", "/global", "/resources", "/insights"]);
function kindOf(route) {
  if (route === "/") return "home";
  if (INDEX_ROUTES.has(route)) return "index";
  if (/^\/services\/.+-overview$/.test(route)) return "practice-overview";
  if (route.startsWith("/services/")) return "service";
  if (route.startsWith("/industries/")) return "industry";
  if (route.startsWith("/global/")) return "market";
  if (route.startsWith("/insights/")) return "guide";
  return "core";
}

// Practice grouping comes from the Mega-menu "Services" groups.
const practiceByRoute = new Map();
for (const [practice, routes] of Object.entries(megaMenu.Services ?? {}))
  for (const r of routes) practiceByRoute.set(r, practice);

/** Workflow-scenes.json actual shape: { route: [input, transformation, review, output] }
 *  (70 routes, always 4 strings; no exception field supplied). Objects are also accepted. */
function normalizeScene(raw) {
  if (!raw) return null;
  let s;
  if (Array.isArray(raw)) {
    const [input, transformation, review, output, exception] = raw;
    s = { input, transformation, review, output, exception };
  } else if (typeof raw === "object") {
    s = {
      input: raw.input, transformation: raw.transformation ?? raw.transform,
      review: raw.review, output: raw.output, exception: raw.exception,
    };
  } else return null;
  for (const k of Object.keys(s)) {
    if (typeof s[k] === "string" && s[k].trim()) s[k] = clean(s[k]);
    else delete s[k];
  }
  return Object.keys(s).length ? s : null;
}

const routes = Object.keys(sitemap);
const missing = [];
const pages = routes.map((route) => {
  const entry = sitemap[route];
  if (!entry?.file) throw new Error(`Sitemap route ${route} has no file`);
  if (/legal-drafts/i.test(entry.file)) throw new Error(`Refusing to publish legal draft for ${route}: ${entry.file}`);
  const file = join(contentRoot, entry.file);
  if (!existsSync(file)) { missing.push(`${route} -> ${entry.file}`); return null; }
  const { h1, intro, blocks } = parseMarkdown(readFileSync(file, "utf8"), route);
  const page = {
    route,
    title: entry.title ?? h1,
    description: entry.description ?? "",
    ...(entry.cta ? { cta: entry.cta } : {}),
    related: (entry.related ?? []).filter((r) => {
      if (!sitemap[r]) console.warn(`WARN ${route}: related route not in sitemap, dropped: ${r}`);
      return Boolean(sitemap[r]);
    }),
    kind: kindOf(route),
    ...(practiceByRoute.has(route) ? { practice: practiceByRoute.get(route) } : {}),
    h1, intro, blocks,
    ...(seo[route]?.title ? { seoTitle: seo[route].title } : {}),
    ...(seo[route]?.description ? { seoDescription: seo[route].description } : {}),
    scene: normalizeScene(scenes[route]),
  };
  return page;
});

if (missing.length) {
  console.error(`MISSING markdown files (${missing.length}):\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
if (pages.length !== routes.length || new Set(pages.map((p) => p.route)).size !== pages.length)
  throw new Error(`Route count mismatch: sitemap=${routes.length} pages=${pages.length}`);

// Nav: preserve Mega-menu order; resolve every route to { route, title }.
const titleOf = (route) => {
  if (!sitemap[route]) throw new Error(`Mega-menu route not in sitemap: ${route}`);
  return { route, title: sitemap[route].title };
};
const nav = Object.entries(megaMenu).map(([label, value]) => {
  if (typeof value === "string") return { label, ...titleOf(value) };
  if (Array.isArray(value)) return { label, items: value.map(titleOf) };
  return {
    label,
    groups: Object.entries(value).map(([g, rs]) => ({ label: g, items: rs.map(titleOf) })),
  };
});

writeFileSync(join(siteDir, "lib/content.json"), JSON.stringify(pages, null, 2) + "\n");
writeFileSync(join(siteDir, "lib/nav.json"), JSON.stringify(nav, null, 2) + "\n");

const kinds = {};
for (const p of pages) kinds[p.kind] = (kinds[p.kind] ?? 0) + 1;
console.log(`package: ${pkg}`);
console.log(`pages: ${pages.length}  kinds: ${JSON.stringify(kinds)}`);
console.log(`with scene: ${pages.filter((p) => p.scene).length}  with practice: ${pages.filter((p) => p.practice).length}  with blocks: ${pages.filter((p) => p.blocks.length).length}  intro-only: ${pages.filter((p) => !p.blocks.length).map((p) => p.route).join(", ") || "none"}`);
console.log(`nav sections: ${nav.map((n) => n.label).join(", ")}`);
console.log("wrote lib/content.json, lib/nav.json");
