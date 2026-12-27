/**
 * Encode generated masters (build/.raw/images, git-ignored) into delivered
 * AVIF + WebP files under public/images/. Never upscales: each output keeps the
 * master's dimensions, because a generated master cannot gain real detail.
 *
 * Run: npm run encode-images
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const RAW = resolve(ROOT, 'build/.raw/images');
const PUB = resolve(ROOT, 'public/images');

/** master (relative to RAW) -> delivered base path (relative to PUB, no extension) */
export const MAP: Record<string, string> = {
  'hero/hero-bridal-desktop.jpg': 'hero/hero-bridal-1280x720',
  'mobile/hero-bridal-mobile.jpg': 'mobile/hero-bridal-720x1280',
  'hero/silk-flow-burgundy.jpg': 'hero/silk-flow-burgundy-1280x720',
  'hero/aari-gold-macro.jpg': 'hero/aari-gold-macro-1280x720',
  'editorial/bride-burgundy-blouse-master.jpg': 'editorial/bride-burgundy-blouse-912x1136',
  'backgrounds/luxury-textile.jpg': 'backgrounds/luxury-textile-1280x720',
  'backgrounds/burgundy-cinematic.jpg': 'backgrounds/burgundy-cinematic-1280x720',
  'backgrounds/ivory-paper.jpg': 'backgrounds/ivory-paper-1280x720',
  'collections/bridal.jpg': 'collections/bridal-1280x800',
  'collections/aari.jpg': 'collections/aari-1280x800',
  'collections/traditional.jpg': 'collections/traditional-1280x800',
  'collections/designer.jpg': 'collections/designer-1280x800',
  'collections/custom.jpg': 'collections/custom-1280x800',
  'products/bridal/royal-maghizham-bridal-front.jpg': 'products/bridal/royal-maghizham-bridal-front-912x1136',
  'products/bridal/kanchi-mahal-bridal-front.jpg': 'products/bridal/kanchi-mahal-bridal-front-912x1136',
  'products/aari/malli-aari-front.jpg': 'products/aari/malli-aari-front-912x1136',
  'products/aari/mayil-aari-front.jpg': 'products/aari/mayil-aari-front-912x1136',
  'products/traditional/temple-thread-traditional-front.jpg': 'products/traditional/temple-thread-traditional-front-912x1136',
  'products/traditional/kundan-langas-traditional-front.jpg': 'products/traditional/kundan-langas-traditional-front-912x1136',
  'products/designer/sculpted-arc-designer-front.jpg': 'products/designer/sculpted-arc-designer-front-912x1136',
  'products/designer/ribbon-line-designer-front.jpg': 'products/designer/ribbon-line-designer-front-912x1136',
  'products/custom/made-to-measure-custom-front.jpg': 'products/custom/made-to-measure-custom-front-912x1136',
  'products/custom/heritage-recreate-custom-front.jpg': 'products/custom/heritage-recreate-custom-front-912x1136',
  'products/aari/malli-aari-front-back.jpg': 'products/aari/malli-aari-back-928x1152',
  'products/bridal/royal-maghizham-bridal-back.jpg': 'products/bridal/royal-maghizham-bridal-back-928x1152',
  'products/designer/sculpted-arc-designer-back.jpg': 'products/designer/sculpted-arc-designer-back-928x1152',
  'products/traditional/temple-thread-traditional-back.jpg': 'products/traditional/temple-thread-traditional-back-928x1152',
  'craft/CRF-01-zari-thread-macro.jpg': 'craft/CRF-01-zari-thread-macro-1280x800',
  'craft/CRF-02-aari-needle-macro.jpg': 'craft/CRF-02-aari-needle-macro-1280x800',
  'craft/CRF-03-sequin-bead-macro.jpg': 'craft/CRF-03-sequin-bead-macro-1280x800',
  'craft/CRF-04-purple-stone-setting.jpg': 'craft/CRF-04-purple-stone-setting-1280x800',
  'craft/CRF-05-green-stone-setting.jpg': 'craft/CRF-05-green-stone-setting-1280x800',
  'craft/CRF-06-glass-bead-cluster.jpg': 'craft/CRF-06-glass-bead-cluster-1280x800',
  'craft/CRF-07-silk-weave-macro.jpg': 'craft/CRF-07-silk-weave-macro-1280x800',
  'craft/CRF-08-neckline-zari-macro.jpg': 'craft/CRF-08-neckline-zari-macro-1280x800',
  'craft/CRF-09-sleeve-edge-macro.jpg': 'craft/CRF-09-sleeve-edge-macro-1280x800',
  'editorial/EDT-02-bridal-neckline-crop.jpg': 'editorial/EDT-02-bridal-neckline-crop-912x1136',
  'editorial/EDT-04-traditional-bridal-still-life.jpg': 'editorial/EDT-04-traditional-bridal-still-life-1152x864',
  'products/bridal/kanchi-mahal-bridal-back.jpg': 'products/bridal/kanchi-mahal-bridal-back-928x1152',
  'products/aari/mayil-aari-back.jpg': 'products/aari/mayil-aari-back-928x1152',
  'products/traditional/kundan-langas-traditional-back.jpg': 'products/traditional/kundan-langas-traditional-back-928x1152',
  'products/designer/ribbon-line-designer-back.jpg': 'products/designer/ribbon-line-designer-back-928x1152',
  'products/custom/heritage-recreate-custom-back.jpg': 'products/custom/heritage-recreate-custom-back-928x1152',
  'editorial/EDT-03-bridal-sleeve-crop-v2.jpg': 'editorial/EDT-03-bridal-sleeve-crop-912x1136',
  'editorial/EDT-05-bridal-campaign-composition.jpg': 'editorial/EDT-05-bridal-campaign-composition-1152x864',
  'editorial/EDT-06-bridal-jewellery-detail.jpg': 'editorial/EDT-06-bridal-jewellery-detail-912x1136',
};

export interface Encoded {
  master: string;
  avif: string;
  webp: string;
  width: number;
  height: number;
  avifBytes: number;
  webpBytes: number;
}

function dims(file: string): { width: number; height: number } {
  const out = execFileSync('identify', ['-format', '%w %h', file]).toString().trim();
  const [w, h] = out.split(' ').map(Number);
  return { width: w!, height: h! };
}

export function encodeAll(): Encoded[] {
  const results: Encoded[] = [];
  for (const [master, base] of Object.entries(MAP)) {
    const src = resolve(RAW, master);
    if (!existsSync(src)) {
      console.warn(`[encode] missing master, skipped: ${master}`);
      continue;
    }
    const avif = resolve(PUB, `${base}.avif`);
    const webp = resolve(PUB, `${base}.webp`);
    mkdirSync(dirname(avif), { recursive: true });
    execFileSync('convert', [src, '-strip', '-quality', '50', '-define', 'heic:speed=4', avif]);
    execFileSync('convert', [src, '-strip', '-quality', '80', '-define', 'webp:method=6', webp]);
    const { width, height } = dims(src);
    results.push({
      master,
      avif: `/images/${base}.avif`,
      webp: `/images/${base}.webp`,
      width,
      height,
      avifBytes: statSync(avif).size,
      webpBytes: statSync(webp).size,
    });
  }
  return results;
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  for (const r of encodeAll()) {
    console.log(`[encode] ${r.master} ${r.width}x${r.height} avif ${(r.avifBytes / 1024).toFixed(0)} KB, webp ${(r.webpBytes / 1024).toFixed(0)} KB`);
  }
}
