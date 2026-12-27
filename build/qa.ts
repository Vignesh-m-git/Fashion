/**
 * Static QA for the built site (no browser required).
 * Verifies: internal links & asset references resolve, every <img> has alt,
 * unique <title>/meta description per page, canonical present, JSON-LD parses,
 * no "undefined"/"NaN" leaks, no product page publishes an unconfirmed price
 * as an offer, and the WhatsApp number is empty (not invented).
 *
 *   npm run qa   → prints a summary and exits non-zero on failure.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { SITE } from '../src/data/site';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

interface Check { name: string; ok: boolean; detail: string }
const checks: Check[] = [];
const add = (name: string, ok: boolean, detail = '') => checks.push({ name, ok, detail });

const pages = walk(DIST);
const titles = new Map<string, string>();
const descs = new Map<string, string>();
const problems: string[] = [];

for (const file of pages) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const route = '/' + rel.replace(/index\.html$/, '');

  // Titles & descriptions
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  if (!title) problems.push(`${route}: missing <title>`);
  if (!desc) problems.push(`${route}: missing meta description`);
  if (desc.length > 320) problems.push(`${route}: description too long (${desc.length})`);
  titles.set(route, title);
  descs.set(route, desc);
  if (!/<link rel="canonical" href="[^"]+"/.test(html)) problems.push(`${route}: missing canonical`);

  // Images need alt
  const imgs = html.match(/<img\b[^>]*>/g) ?? [];
  const noAlt = imgs.filter((t) => !/\balt="/.test(t));
  if (noAlt.length) problems.push(`${route}: ${noAlt.length} <img> without alt`);

  // Leaks
  if (/>undefined<|NaN|\[object Object\]/.test(html)) problems.push(`${route}: rendering leak (undefined/NaN)`);

  // JSON-LD parses
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]!); } catch { problems.push(`${route}: invalid JSON-LD`); }
  }

  // Internal references (href/src) resolve to dist files or in-page anchors
  const refs = [...html.matchAll(/\b(?:href|src)="([^"#]*)(#[^"]*)?"/g)].map((m) => m[1]!);
  for (const m of html.matchAll(/\bsrcset="([^"]*)"/g)) refs.push(...m[1]!.split(',').map((x) => x.trim().split(' ')[0]!));
  for (const ref0 of refs) {
    const ref = ref0.split('?')[0]!;
    if (!ref || /^(https?:|mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    if (ref.startsWith('//')) continue;
    const target = ref.startsWith('/') ? join(DIST, ref) : join(DIST, rel, '..', ref);
    const candidates = [target, join(target, 'index.html')];
    if (!candidates.some((c) => existsSync(c) && statSync(c).isFile())) {
      problems.push(`${route}: broken reference ${ref}`);
    }
  }

  // Explorer / hash anchors must exist on the page
  for (const m of html.matchAll(/\bhref="#([^"]+)"/g)) {
    if (!html.includes(`id="${m[1]}"`)) problems.push(`${route}: missing anchor #${m[1]}`);
  }

  // Product pages: no published Offer/price in JSON-LD
  if (route.startsWith('/products/') && /"@type":"Offer"/.test(html)) {
    problems.push(`${route}: JSON-LD Offer present — indicative prices must not be published as offers`);
  }
}

// Unique titles/descriptions across site
const dupTitles = [...titles.values()].filter((t, i, a) => a.indexOf(t) !== i);
add('Unique page titles', dupTitles.length === 0, dupTitles.length ? `dupes: ${[...new Set(dupTitles)].join(', ')}` : `${titles.size} pages`);
const dupDesc = [...descs.values()].filter((t, i, a) => t && a.indexOf(t) !== i);
add('Unique meta descriptions', dupDesc.length === 0, dupDesc.length ? `dupes found` : `${descs.size} pages`);

add('All internal links/assets resolve & alt present & no leaks', problems.length === 0,
  problems.length ? `${problems.length} issue(s):\n    - ${problems.slice(0, 30).join('\n    - ')}` : `${pages.length} HTML pages checked`);

add('WhatsApp number not invented', SITE.contact.whatsappNumber === '', SITE.contact.whatsappNumber ? 'number set' : 'empty (Instagram fallback active)');
add('Sitemap present', existsSync(join(DIST, 'sitemap.xml')));
add('robots.txt references sitemap', existsSync(join(DIST, 'robots.txt')) && readFileSync(join(DIST, 'robots.txt'), 'utf8').includes('sitemap.xml'));
add('Draco decoder copied for DRACOLoader', existsSync(join(DIST, 'draco/gltf/draco_decoder.wasm')));
add('Optimised GLBs shipped (silk, embroidery, showroom, blouse, ornaments)', ['silk-fabric.glb','embroidered-fabric.glb','fashion-showroom.glb','bridal-blouse-display.glb','ornaments/gem-purple.glb','ornaments/gem-green.glb','ornaments/bead-transparent.glb','ornaments/gold-motif.glb'].every((f) => existsSync(join(DIST, 'models', f))));

const bundle = JSON.parse(readFileSync(resolve(ROOT, 'build/.gen/bundle-report.json'), 'utf8')) as { initialGzKb: number; budgetKbGz: number };
add('Initial JS+CSS within 200 KB gzip budget', bundle.initialGzKb <= bundle.budgetKbGz, `${bundle.initialGzKb} KB gzip`);

const failed = checks.filter((c) => !c.ok);
const lines = [
  '# Static QA report',
  '',
  `Generated: ${new Date().toISOString()}`,
  `Pages checked: ${pages.length}`,
  '',
  '| Check | Result | Detail |',
  '| --- | --- | --- |',
  ...checks.map((c) => `| ${c.name} | ${c.ok ? 'PASS' : 'FAIL'} | ${c.detail.replace(/\n/g, ' ')} |`),
  '',
  `**${checks.length - failed.length}/${checks.length} checks passed.**`,
];
mkdirSync(resolve(ROOT, 'docs/qa'), { recursive: true });
writeFileSync(resolve(ROOT, 'docs/qa/static-qa-report.md'), lines.join('\n') + '\n');

for (const c of checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && !c.ok ? `\n      ${c.detail}` : c.detail ? `  (${c.detail})` : ''}`);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed. Report: docs/qa/static-qa-report.md`);
if (failed.length) process.exit(1);
