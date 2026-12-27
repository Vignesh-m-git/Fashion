/**
 * Build / dev / preview orchestrator.
 *
 *   npm run build     → clean dist, generate HTML, bundle JS+CSS with esbuild, copy assets, report bundle sizes
 *   npm run dev       → same + esbuild watch, served on 0.0.0.0:5173 (rebuilds JS/CSS on change; re-run for content edits)
 *   npm run preview   → serve dist/ on 0.0.0.0:4173
 */
import * as esbuild from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { generateSite } from './generate';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');
const mode = process.argv[2] ?? 'build';

const bundleOptions = (dev: boolean): esbuild.BuildOptions => ({
  absWorkingDir: ROOT,
  entryPoints: [
    { in: 'src/main.ts', out: 'main' },
    { in: 'src/styles/index.css', out: 'site' },
  ],
  bundle: true,
  format: 'esm',
  target: ['es2020', 'chrome90', 'firefox90', 'safari15'],
  splitting: true,
  outdir: join(DIST, 'assets'),
  chunkNames: 'chunks/[name]-[hash]',
  minify: !dev,
  sourcemap: dev ? 'linked' : false,
  metafile: true,
  logLevel: 'warning',
  legalComments: 'none',
  external: ['/images/*'],
  define: { 'process.env.NODE_ENV': dev ? '"development"' : '"production"' },
});

function copyStatic() {
  const pub = resolve(ROOT, 'public');
  if (existsSync(pub)) cpSync(pub, DIST, { recursive: true });
  // Draco decoder for DRACOLoader (served at /draco/gltf/)
  const draco = resolve(ROOT, 'node_modules/three/examples/jsm/libs/draco/gltf');
  cpSync(draco, join(DIST, 'draco/gltf'), { recursive: true });
}

function report(meta: esbuild.Metafile) {
  // Initial load = files reachable from the entry via STATIC imports only.
  // Dynamic import() targets (three.js scenes) are lazy and reported separately.
  const outs = meta.outputs;
  const entryKey = Object.keys(outs).find((k) => outs[k]!.entryPoint?.endsWith('src/main.ts'));
  const initial = new Set<string>();
  const walk = (k: string) => {
    if (initial.has(k)) return;
    initial.add(k);
    for (const imp of outs[k]?.imports ?? []) if (imp.kind === 'import-statement') walk(imp.path);
  };
  if (entryKey) walk(entryKey);
  const cssKey = Object.keys(outs).find((k) => k.endsWith('site.css'));
  if (cssKey) initial.add(cssKey);

  const rows: { file: string; kb: number; gzKb: number; kind: string }[] = [];
  for (const file of Object.keys(outs)) {
    if (!file.endsWith('.js') && !file.endsWith('.css')) continue;
    const buf = readFileSync(resolve(ROOT, file));
    rows.push({
      file: file.replace(ROOT + '/', '').replace('dist/', ''),
      kb: +(buf.length / 1024).toFixed(1),
      gzKb: +(gzipSync(buf).length / 1024).toFixed(1),
      kind: initial.has(file) ? 'initial' : 'lazy',
    });
  }
  const initialRows = rows.filter((r) => r.kind === 'initial');
  const initialGz = initialRows.reduce((a, r) => a + r.gzKb, 0);
  const jsOnly = initialRows.filter((r) => r.file.endsWith('.js')).reduce((a, r) => a + r.gzKb, 0);
  const json = {
    generatedAt: new Date().toISOString(),
    budgetKbGz: 200,
    initialGzKb: +initialGz.toFixed(1),
    initialJsGzKb: +jsOnly.toFixed(1),
    withinBudget: initialGz <= 200,
    files: rows,
  };
  mkdirSync(resolve(ROOT, 'build/.gen'), { recursive: true });
  writeFileSync(resolve(ROOT, 'build/.gen/bundle-report.json'), JSON.stringify(json, null, 2));
  console.log('\n[bundle] file                                     raw KB   gzip KB  kind');
  for (const r of rows) console.log(`[bundle] ${r.file.padEnd(42)} ${String(r.kb).padStart(7)}  ${String(r.gzKb).padStart(8)}  ${r.kind}`);
  console.log(`[bundle] initial JS+CSS (gzip): ${initialGz.toFixed(1)} KB  (budget 200 KB) ${initialGz <= 200 ? 'OK' : 'OVER'}`);
}

async function build() {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  const r = generateSite(DIST);
  console.log(`[generate] ${r.pages} pages, ${r.images} sample frames`);
  const result = await esbuild.build(bundleOptions(false));
  copyStatic();
  report(result.metafile!);
  return result;
}

// ---------- tiny static server (dev + preview) ----------
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.json': 'application/json', '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.map': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
};

function serve(port: number, label: string) {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    let file = join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      const fallback = join(DIST, '404.html');
      res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
      res.end(existsSync(fallback) ? readFileSync(fallback) : 'Not found');
      return;
    }
    res.writeHead(200, {
      'content-type': MIME[extname(file)] ?? 'application/octet-stream',
      'cache-control': mode === 'dev' ? 'no-cache' : 'public, max-age=300',
    });
    res.end(readFileSync(file));
  });
  server.listen(port, '0.0.0.0', () => console.log(`[${label}] http://0.0.0.0:${port}`));
}

async function main() {
  if (mode === 'preview') {
    if (!existsSync(join(DIST, 'index.html'))) await build();
    serve(4173, 'preview');
    return;
  }
  await build();
  if (mode === 'dev') {
    const ctx = await esbuild.context(bundleOptions(true));
    await ctx.watch();
    serve(5173, 'dev');
    console.log('[dev] watching src/ for JS/CSS changes. Re-run "npm run dev" after editing build/ content.');
    return;
  }
  console.log('[build] done → dist/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

