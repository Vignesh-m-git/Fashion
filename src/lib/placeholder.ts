/**
 * Procedural SVG placeholder generator.
 *
 * Why this exists: the brief forbids fabricating product photography or
 * misrepresenting designs. Until the atelier supplies real photographs, every
 * product image renders as an elegant, clearly-labelled SAMPLE FRAME — never
 * presented as an actual garment. These SVGs are generated at build time into
 * /public/images/products/ and are fully crawlable (real <img> alt text).
 */

export type PlaceholderKind = 'front' | 'back' | 'sleeve' | 'detail' | 'cover';

export interface PlaceholderOptions {
  title: string;
  kind: PlaceholderKind;
  seed: string;
  w?: number;
  h?: number;
  showNote?: boolean;
}

function escapeXML(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Tiny deterministic PRNG (mulberry32) seeded from a string. */
function makeRng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build a symmetric gold-petal mandala as an SVG group string. */
function mandala(cx: number, cy: number, r: number, petals: number, rng: () => number): string {
  const paths: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    const c1x = cx + Math.cos(a - 0.3) * r * 0.5;
    const c1y = cy + Math.sin(a - 0.3) * r * 0.5;
    const c2x = cx + Math.cos(a + 0.3) * r * 0.5;
    const c2y = cy + Math.sin(a + 0.3) * r * 0.5;
    const op = (0.35 + rng() * 0.4).toFixed(2);
    paths.push(
      `<path d="M ${cx.toFixed(1)} ${cy.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)} Z" fill="none" stroke="#C9A24B" stroke-width="1.4" opacity="${op}"/>`,
    );
  }
  return paths.join('');
}

export function placeholderSVG(opts: PlaceholderOptions): string {
  const w = opts.w ?? 1000;
  const h = opts.h ?? 1250;
  const rng = makeRng(opts.seed + opts.kind);
  const cx = w / 2;
  const cy = h / 2;
  const title = escapeXML(opts.title);
  const kindLabel = escapeXML(opts.kind.toUpperCase());

  // Decorative gold motifs
  const motifR = Math.min(w, h) * 0.32;
  const motif = [
    mandala(cx, cy, motifR, 12, rng),
    mandala(cx, cy, motifR * 0.66, 8, rng),
  ].join('');

  // A few drifting paisley accents in the corners
  const accents: string[] = [];
  const corners = [
    [w * 0.18, h * 0.2],
    [w * 0.82, h * 0.2],
    [w * 0.18, h * 0.8],
    [w * 0.82, h * 0.8],
  ];
  for (const [ax, ay] of corners) {
    const r = 40 + rng() * 50;
    accents.push(
      `<path d="M ${ax} ${ay} q ${r} ${-r * 1.4} ${r * 1.8} ${-r * 0.2} q ${-r * 0.6} ${r} ${-r * 1.8} ${r * 0.2}" fill="none" stroke="#C9A24B" stroke-width="1.6" opacity="0.5"/>`,
    );
  }

  // Labelled by default: a sample frame must never pass as a real photograph.
  const note = (opts.showNote ?? true)
    ? `<text x="${cx}" y="${h - 46}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="20" letter-spacing="1.5" fill="#8A7C6E">SAMPLE FRAME — replace with the actual product photograph</text>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title} — sample frame">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBF7F0"/>
      <stop offset="0.55" stop-color="#F4ECDF"/>
      <stop offset="1" stop-color="#EDE2D0"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.7">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.7"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="14" stroke="#C9A24B" stroke-width="0.4" opacity="0.07"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#weave)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <g>${motif}</g>
  <g>${accents.join('')}</g>
  <rect x="34" y="34" width="${w - 68}" height="${h - 68}" fill="none" stroke="#6E1A28" stroke-width="2" opacity="0.55"/>
  <rect x="46" y="46" width="${w - 92}" height="${h - 92}" fill="none" stroke="#C9A24B" stroke-width="1" opacity="0.7"/>
  <text x="${cx}" y="${cy - 18}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="${Math.round(w * 0.052)}" font-style="italic" fill="#3A2A22">${title}</text>
  <text x="${cx}" y="${cy + 26}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="22" letter-spacing="6" fill="#8A7C6E">FASHION OUTFITS</text>
  <text x="${cx}" y="${cy + Math.round(h * 0.30)}" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="120" font-weight="700" letter-spacing="14" fill="#C9A24B" opacity="0.16">${kindLabel}</text>
  ${note}
</svg>`;
}
