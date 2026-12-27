/**
 * Asset manifest: the single place where image and model paths are declared.
 *
 * Status:
 *  - 'available' : delivered file exists under public/ (AVIF + WebP).
 *  - 'pending'   : not yet generated. `fallback` is a labelled SVG sample frame
 *                  that keeps the page complete until the real file is produced.
 *
 * Demonstration rule: every product image is a DEMONSTRATION CONCEPT. Its alt
 * text says so. These are never authentic business inventory.
 */

export type AssetKind = 'photo' | 'demonstration' | 'model' | 'texture' | 'animation';

export interface ImageAsset {
  id: string;
  kind: AssetKind;
  section: string;
  alt: string;
  width: number;
  height: number;
  status: 'available' | 'pending';
  /** Delivered base path without extension, e.g. /images/hero/hero-bridal-1280x720 */
  base?: string;
  /** Fallback always renders: a labelled SVG sample frame or a static image. */
  fallback: string;
  priority: 'critical' | 'high' | 'low';
}

export const IMAGES: Record<string, ImageAsset> = {
  'hero-desktop': {
    id: 'hero-desktop', kind: 'photo', section: 'hero',
    alt: 'Indian bride in a burgundy embroidered silk blouse with gold Aari work, burgundy silk unfolding behind her (generated editorial photograph)',
    width: 1280, height: 720, status: 'available',
    base: '/images/hero/hero-bridal-1280x720',
    fallback: '/images/hero/hero-bridal-1280x720.webp', priority: 'critical',
  },
  'hero-mobile': {
    id: 'hero-mobile', kind: 'photo', section: 'hero',
    alt: 'Indian bride in a burgundy embroidered silk blouse, portrait composition (generated editorial photograph)',
    width: 720, height: 1280, status: 'available',
    base: '/images/mobile/hero-bridal-720x1280',
    fallback: '/images/mobile/hero-bridal-720x1280.webp', priority: 'critical',
  },
  'silk-flow': {
    id: 'silk-flow', kind: 'photo', section: 'story',
    alt: 'Flowing burgundy silk with soft gold highlights (generated textile photograph)',
    width: 1280, height: 720, status: 'available',
    base: '/images/hero/silk-flow-burgundy-1280x720',
    fallback: '/images/hero/silk-flow-burgundy-1280x720.webp', priority: 'low',
  },
  'aari-macro': {
    id: 'aari-macro', kind: 'photo', section: 'craft',
    alt: 'Macro view of antique gold Aari thread and motifs on burgundy silk (generated photograph)',
    width: 1280, height: 720, status: 'available',
    base: '/images/hero/aari-gold-macro-1280x720',
    fallback: '/images/hero/aari-gold-macro-1280x720.webp', priority: 'low',
  },
  'editorial-bride-back': {
    id: 'editorial-bride-back', kind: 'photo', section: 'story',
    alt: 'Bride in a burgundy blouse with gold Aari embroidery seen from the back (generated editorial photograph, model not a customer)',
    width: 912, height: 1136, status: 'available',
    base: '/images/editorial/bride-burgundy-blouse-912x1136',
    fallback: '/images/editorial/bride-burgundy-blouse-912x1136.webp', priority: 'high',
  },
  'bg-luxury-textile': {
    id: 'bg-luxury-textile', kind: 'photo', section: 'backgrounds',
    alt: '', width: 1280, height: 720, status: 'available',
    base: '/images/backgrounds/luxury-textile-1280x720',
    fallback: '/images/backgrounds/luxury-textile-1280x720.webp', priority: 'low',
  },
  'bg-burgundy-cinematic': {
    id: 'bg-burgundy-cinematic', kind: 'photo', section: 'backgrounds',
    alt: '', width: 1280, height: 720, status: 'available',
    base: '/images/backgrounds/burgundy-cinematic-1280x720',
    fallback: '/images/backgrounds/burgundy-cinematic-1280x720.webp', priority: 'low',
  },
  'bg-ivory-paper': {
    id: 'bg-ivory-paper', kind: 'photo', section: 'backgrounds',
    alt: '', width: 1280, height: 720, status: 'available',
    base: '/images/backgrounds/ivory-paper-1280x720',
    fallback: '/images/backgrounds/ivory-paper-1280x720.webp', priority: 'low',
  },
  'collection-bridal': {
    id: 'collection-bridal', kind: 'photo', section: 'collections',
    alt: 'Bridal Collection: burgundy embroidered bridal blouse with gold Aari work (generated editorial photograph)',
    width: 1280, height: 800, status: 'available',
    base: '/images/collections/bridal-1280x800',
    fallback: '/images/collections/bridal-1280x800.webp', priority: 'high',
  },
  'collection-aari': {
    id: 'collection-aari', kind: 'photo', section: 'collections',
    alt: 'Aari Collection: pastel silk blouse with fine gold Aari trail embroidery (generated demonstration photograph)',
    width: 1280, height: 800, status: 'available',
    base: '/images/collections/aari-1280x800',
    fallback: '/images/collections/aari-1280x800.webp', priority: 'low',
  },
  'collection-traditional': {
    id: 'collection-traditional', kind: 'photo', section: 'collections',
    alt: 'Traditional Collection banner (generated editorial photograph)',
    width: 1280, height: 800, status: 'available',
    base: '/images/collections/traditional-1280x800',
    fallback: '/images/collections/traditional-1280x800.webp', priority: 'low',
  },
  'collection-designer': {
    id: 'collection-designer', kind: 'photo', section: 'collections',
    alt: 'Designer Blouses banner (generated editorial photograph)',
    width: 1280, height: 800, status: 'available',
    base: '/images/collections/designer-1280x800',
    fallback: '/images/collections/designer-1280x800.webp', priority: 'low',
  },
  'collection-custom': {
    id: 'collection-custom', kind: 'photo', section: 'collections',
    alt: 'Custom Bridal Designs banner (generated editorial photograph)',
    width: 1280, height: 800, status: 'available',
    base: '/images/collections/custom-1280x800',
    fallback: '/images/collections/custom-1280x800.webp', priority: 'low',
  },
  'product-royal-maghizham-bridal-front': {
    id: 'product-royal-maghizham-bridal-front', kind: 'demonstration', section: 'products',
    alt: 'Royal Magizham Bridal Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/bridal/royal-maghizham-bridal-front-912x1136',
    fallback: '/images/products/bridal/royal-maghizham-bridal-front-912x1136.webp', priority: 'high',
  },
  'product-kanchi-mahal-bridal-front': {
    id: 'product-kanchi-mahal-bridal-front', kind: 'demonstration', section: 'products',
    alt: 'Kanchi Mahal Bridal Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/bridal/kanchi-mahal-bridal-front-912x1136',
    fallback: '/images/products/bridal/kanchi-mahal-bridal-front-912x1136.webp', priority: 'high',
  },
  'product-malli-aari-front': {
    id: 'product-malli-aari-front', kind: 'demonstration', section: 'products',
    alt: 'Malli Aari Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/aari/malli-aari-front-912x1136',
    fallback: '/images/products/aari/malli-aari-front-912x1136.webp', priority: 'high',
  },
  'product-mayil-aari-front': {
    id: 'product-mayil-aari-front', kind: 'demonstration', section: 'products',
    alt: 'Mayil Aari Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/aari/mayil-aari-front-912x1136',
    fallback: '/images/products/aari/mayil-aari-front-912x1136.webp', priority: 'low',
  },
  'product-temple-thread-traditional-front': {
    id: 'product-temple-thread-traditional-front', kind: 'demonstration', section: 'products',
    alt: 'Temple Thread Traditional Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/traditional/temple-thread-traditional-front-912x1136',
    fallback: '/images/products/traditional/temple-thread-traditional-front-912x1136.webp', priority: 'low',
  },
  'product-kundan-langas-traditional-front': {
    id: 'product-kundan-langas-traditional-front', kind: 'demonstration', section: 'products',
    alt: 'Kundan Langas Traditional Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/traditional/kundan-langas-traditional-front-912x1136',
    fallback: '/images/products/traditional/kundan-langas-traditional-front-912x1136.webp', priority: 'low',
  },
  'product-sculpted-arc-designer-front': {
    id: 'product-sculpted-arc-designer-front', kind: 'demonstration', section: 'products',
    alt: 'Sculpted Arc Designer Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/designer/sculpted-arc-designer-front-912x1136',
    fallback: '/images/products/designer/sculpted-arc-designer-front-912x1136.webp', priority: 'high',
  },
  'product-ribbon-line-designer-front': {
    id: 'product-ribbon-line-designer-front', kind: 'demonstration', section: 'products',
    alt: 'Ribbon Line Designer Blouse, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/designer/ribbon-line-designer-front-912x1136',
    fallback: '/images/products/designer/ribbon-line-designer-front-912x1136.webp', priority: 'low',
  },
  'product-made-to-measure-custom-front': {
    id: 'product-made-to-measure-custom-front', kind: 'demonstration', section: 'products',
    alt: 'Made-to-Measure Bridal, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/custom/made-to-measure-custom-front-912x1136',
    fallback: '/images/products/custom/made-to-measure-custom-front-912x1136.webp', priority: 'low',
  },
  'product-heritage-recreate-custom-front': {
    id: 'product-heritage-recreate-custom-front', kind: 'demonstration', section: 'products',
    alt: 'Heritage Recreation, front view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/products/custom/heritage-recreate-custom-front-912x1136',
    fallback: '/images/products/custom/heritage-recreate-custom-front-912x1136.webp', priority: 'low',
  },
  'craft-crf-01': {
    id: 'craft-crf-01', kind: 'photo', section: 'craftsmanship',
    alt: 'Gold zari thread couched in a spiral on burgundy silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-01-zari-thread-macro-1280x800',
    fallback: '/images/craft/CRF-01-zari-thread-macro-1280x800.webp', priority: 'low',
  },
  'craft-crf-02': {
    id: 'craft-crf-02', kind: 'photo', section: 'craftsmanship',
    alt: 'Aari needle passing through silk beside gold stitchwork (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-02-aari-needle-macro-1280x800',
    fallback: '/images/craft/CRF-02-aari-needle-macro-1280x800.webp', priority: 'low',
  },
  'craft-crf-03': {
    id: 'craft-crf-03', kind: 'photo', section: 'craftsmanship',
    alt: 'Gold sequins and beads arranged on burgundy silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-03-sequin-bead-macro-1280x800',
    fallback: '/images/craft/CRF-03-sequin-bead-macro-1280x800.webp', priority: 'low',
  },
  'product-malli-aari-back': {
    id: 'product-malli-aari-back', kind: 'demonstration', section: 'products',
    alt: 'Malli Aari Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/aari/malli-aari-back-928x1152',
    fallback: '/images/products/aari/malli-aari-back-928x1152.webp', priority: 'low',
  },
  'product-royal-maghizham-bridal-back': {
    id: 'product-royal-maghizham-bridal-back', kind: 'demonstration', section: 'products',
    alt: 'Royal Magizham Bridal Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/bridal/royal-maghizham-bridal-back-928x1152',
    fallback: '/images/products/bridal/royal-maghizham-bridal-back-928x1152.webp', priority: 'low',
  },
  'product-sculpted-arc-designer-back': {
    id: 'product-sculpted-arc-designer-back', kind: 'demonstration', section: 'products',
    alt: 'Sculpted Arc Designer Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/designer/sculpted-arc-designer-back-928x1152',
    fallback: '/images/products/designer/sculpted-arc-designer-back-928x1152.webp', priority: 'low',
  },
  'product-temple-thread-traditional-back': {
    id: 'product-temple-thread-traditional-back', kind: 'demonstration', section: 'products',
    alt: 'Temple Thread Traditional Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/traditional/temple-thread-traditional-back-928x1152',
    fallback: '/images/products/traditional/temple-thread-traditional-back-928x1152.webp', priority: 'low',
  },
  'craft-crf-04': {
    id: 'craft-crf-04', kind: 'photo', section: 'craftsmanship',
    alt: 'Purple decorative stone in an antique gold bezel on burgundy silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-04-purple-stone-setting-1280x800',
    fallback: '/images/craft/CRF-04-purple-stone-setting-1280x800.webp', priority: 'low',
  },
  'craft-crf-05': {
    id: 'craft-crf-05', kind: 'photo', section: 'craftsmanship',
    alt: 'Green decorative stone in an antique gold bezel on burgundy silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-05-green-stone-setting-1280x800',
    fallback: '/images/craft/CRF-05-green-stone-setting-1280x800.webp', priority: 'low',
  },
  'craft-crf-06': {
    id: 'craft-crf-06', kind: 'photo', section: 'craftsmanship',
    alt: 'Cluster of transparent glass beads on ivory silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-06-glass-bead-cluster-1280x800',
    fallback: '/images/craft/CRF-06-glass-bead-cluster-1280x800.webp', priority: 'low',
  },
  'craft-crf-07': {
    id: 'craft-crf-07', kind: 'photo', section: 'craftsmanship',
    alt: 'Close weave of burgundy silk (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-07-silk-weave-macro-1280x800',
    fallback: '/images/craft/CRF-07-silk-weave-macro-1280x800.webp', priority: 'low',
  },
  'craft-crf-08': {
    id: 'craft-crf-08', kind: 'photo', section: 'craftsmanship',
    alt: 'Antique gold zari embroidery along a burgundy neckline (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-08-neckline-zari-macro-1280x800',
    fallback: '/images/craft/CRF-08-neckline-zari-macro-1280x800.webp', priority: 'low',
  },
  'craft-crf-09': {
    id: 'craft-crf-09', kind: 'photo', section: 'craftsmanship',
    alt: 'Gold embroidery and seed beads on an ivory sleeve hem (generated macro photograph, illustrative)',
    width: 1280, height: 800, status: 'available',
    base: '/images/craft/CRF-09-sleeve-edge-macro-1280x800',
    fallback: '/images/craft/CRF-09-sleeve-edge-macro-1280x800.webp', priority: 'low',
  },
  'editorial-edt-02': {
    id: 'editorial-edt-02', kind: 'photo', section: 'editorial',
    alt: 'Bridal neckline on a burgundy embroidered blouse, face out of frame (generated editorial photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/editorial/EDT-02-bridal-neckline-crop-912x1136',
    fallback: '/images/editorial/EDT-02-bridal-neckline-crop-912x1136.webp', priority: 'low',
  },
  'editorial-edt-04': {
    id: 'editorial-edt-04', kind: 'photo', section: 'editorial',
    alt: 'Folded burgundy embroidered blouse with jasmine and gold bangles on a carved tray, no people (generated editorial photograph)',
    width: 1152, height: 864, status: 'available',
    base: '/images/editorial/EDT-04-traditional-bridal-still-life-1152x864',
    fallback: '/images/editorial/EDT-04-traditional-bridal-still-life-1152x864.webp', priority: 'low',
  },
  'product-kanchi-mahal-bridal-back': {
    id: 'product-kanchi-mahal-bridal-back', kind: 'demonstration', section: 'products',
    alt: 'Kanchi Mahal Bridal Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/bridal/kanchi-mahal-bridal-back-928x1152',
    fallback: '/images/products/bridal/kanchi-mahal-bridal-back-928x1152.webp', priority: 'low',
  },
  'product-mayil-aari-back': {
    id: 'product-mayil-aari-back', kind: 'demonstration', section: 'products',
    alt: 'Mayil Aari Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/aari/mayil-aari-back-928x1152',
    fallback: '/images/products/aari/mayil-aari-back-928x1152.webp', priority: 'low',
  },
  'product-kundan-langas-traditional-back': {
    id: 'product-kundan-langas-traditional-back', kind: 'demonstration', section: 'products',
    alt: 'Kundan Langas Traditional Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/traditional/kundan-langas-traditional-back-928x1152',
    fallback: '/images/products/traditional/kundan-langas-traditional-back-928x1152.webp', priority: 'low',
  },
  'product-ribbon-line-designer-back': {
    id: 'product-ribbon-line-designer-back', kind: 'demonstration', section: 'products',
    alt: 'Ribbon Line Designer Blouse, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/designer/ribbon-line-designer-back-928x1152',
    fallback: '/images/products/designer/ribbon-line-designer-back-928x1152.webp', priority: 'low',
  },
  'product-heritage-recreate-custom-back': {
    id: 'product-heritage-recreate-custom-back', kind: 'demonstration', section: 'products',
    alt: 'Heritage Recreation, back view: demonstration design concept, generated image (not an authentic product photograph)',
    width: 928, height: 1152, status: 'available',
    base: '/images/products/custom/heritage-recreate-custom-back-928x1152',
    fallback: '/images/products/custom/heritage-recreate-custom-back-928x1152.webp', priority: 'low',
  },
  'editorial-edt-03': {
    id: 'editorial-edt-03', kind: 'photo', section: 'editorial',
    alt: 'Bridal sleeve with gold zari band, face out of frame (generated editorial photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/editorial/EDT-03-bridal-sleeve-crop-912x1136',
    fallback: '/images/editorial/EDT-03-bridal-sleeve-crop-912x1136.webp', priority: 'low',
  },
  'editorial-edt-05': {
    id: 'editorial-edt-05', kind: 'photo', section: 'editorial',
    alt: 'Bridal blouse over an antique chair with dupatta and jasmine, no people (generated editorial photograph)',
    width: 1152, height: 864, status: 'available',
    base: '/images/editorial/EDT-05-bridal-campaign-composition-1152x864',
    fallback: '/images/editorial/EDT-05-bridal-campaign-composition-1152x864.webp', priority: 'low',
  },
  'editorial-edt-06': {
    id: 'editorial-edt-06', kind: 'photo', section: 'editorial',
    alt: 'Kundan necklace with pearls above a burgundy embroidered neckline, face out of frame (generated editorial photograph)',
    width: 912, height: 1136, status: 'available',
    base: '/images/editorial/EDT-06-bridal-jewellery-detail-912x1136',
    fallback: '/images/editorial/EDT-06-bridal-jewellery-detail-912x1136.webp', priority: 'low',
  },
};

/** Ensures the picture element and CSS reference a real delivered file. */
export function imageSources(id: string): { avif?: string; webp: string; fallback: string } {
  const a = IMAGES[id];
  if (!a) throw new Error(`Unknown image asset: ${id}`);
  if (a.status === 'available' && a.base) {
    return { avif: `${a.base}.avif`, webp: `${a.base}.webp`, fallback: a.fallback };
  }
  return { webp: a.fallback, fallback: a.fallback };
}

/** 3D models (GLB, Draco-compressed). All are DEMONSTRATION assets, not garments. */
export const MODELS: Record<string, { id: string; path: string; bytes: number; description: string; section: string; animation: string }> = {
  'model-silk-fabric': { id: 'model-silk-fabric', path: '/models/silk-fabric.glb', bytes: 346040, description: 'Burgundy silk drape with morph-target unfold (demonstration; procedural mesh)', section: 'hero', animation: 'morph unfold (weights, 7 keys)' },
  'model-embroidered-fabric': { id: 'model-embroidered-fabric', path: '/models/embroidered-fabric.glb', bytes: 154880, description: 'Burgundy silk with gold vine embroidery and purple/green stones (demonstration)', section: 'craftsmanship', animation: 'PBR: base, normal, metallic-roughness' },
  'model-fashion-showroom': { id: 'model-fashion-showroom', path: '/models/fashion-showroom.glb', bytes: 37276, description: 'Minimal showroom: marble floor, plaster walls, three walnut plinths with velvet tops', section: 'showroom (not yet wired)', animation: 'none' },
  'model-bridal-blouse-display': { id: 'model-bridal-blouse-display', path: '/models/bridal-blouse-display.glb', bytes: 172756, description: 'Generic dress form with a demonstration blouse shell; turntable rotation', section: 'explorer (not yet wired)', animation: 'turntable (rotation, 5 keys)' },
  'model-ornament-gem-purple': { id: 'model-ornament-gem-purple', path: '/models/ornaments/gem-purple.glb', bytes: 10260, description: 'Purple cabochon stone (reusable ornament)', section: 'reusable', animation: '' },
  'model-ornament-gem-green': { id: 'model-ornament-gem-green', path: '/models/ornaments/gem-green.glb', bytes: 10372, description: 'Green cabochon stone (reusable ornament)', section: 'reusable', animation: '' },
  'model-ornament-bead-transparent': { id: 'model-ornament-bead-transparent', path: '/models/ornaments/bead-transparent.glb', bytes: 4396, description: 'Transparent glass bead (reusable ornament)', section: 'reusable', animation: '' },
  'model-ornament-gold-motif': { id: 'model-ornament-gold-motif', path: '/models/ornaments/gold-motif.glb', bytes: 26668, description: 'Antique gold zari spiral motif (reusable ornament)', section: 'reusable', animation: '' },
};
