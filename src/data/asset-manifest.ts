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
    alt: 'Traditional Collection banner (pending generation)',
    width: 1600, height: 1000, status: 'pending',
    fallback: '/images/generated/collections/traditional.svg', priority: 'low',
  },
  'collection-designer': {
    id: 'collection-designer', kind: 'photo', section: 'collections',
    alt: 'Designer Blouses banner (pending generation)',
    width: 1600, height: 1000, status: 'pending',
    fallback: '/images/generated/collections/designer.svg', priority: 'low',
  },
  'collection-custom': {
    id: 'collection-custom', kind: 'photo', section: 'collections',
    alt: 'Custom Bridal Designs banner (pending generation)',
    width: 1600, height: 1000, status: 'pending',
    fallback: '/images/generated/collections/custom.svg', priority: 'low',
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
