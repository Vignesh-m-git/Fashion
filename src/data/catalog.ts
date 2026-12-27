/**
 * Product & collection catalogue.
 *
 * NOTE ON DATA INTEGRITY:
 *  - Product imagery in this build uses elegant SVG placeholders. They are NOT
 *    real photographs and are clearly labelled as such. Real product photos
 *    must be supplied by the atelier and dropped into /public/images/products/.
 *  - `priceFrom` values are INDICATIVE starting points only and must be
 *    confirmed with the atelier before any order is placed.
 *  - Counts are described qualitatively ("12+ designs") rather than asserted
 *    as exact live inventory.
 */

export const CATALOG_IS_PLACEHOLDER = true;

export type CollectionId = 'bridal' | 'aari' | 'traditional' | 'designer' | 'custom';
export type ProductCategory = 'Bridal' | 'Aari' | 'Traditional' | 'Designer' | 'Custom';
export type ViewKind = 'front' | 'back' | 'sleeve' | 'detail';

export interface ProductSpec {
  neck: string;
  sleeve: string;
  work: string[];
  fabric: string;
}

export interface Product {
  id: string;
  name: string;
  collectionId: CollectionId;
  category: ProductCategory;
  summary: string;
  description: string;
  priceFrom?: number;
  customizable: boolean;
  featured?: boolean;
  specs: ProductSpec;
}

export interface Collection {
  id: CollectionId;
  name: string;
  tagline: string;
  description: string;
  /** Accent hex used to theme the collection section. */
  accent: string;
  /** Qualitative availability, not asserted live inventory. */
  countLabel: string;
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'bridal',
    name: 'Bridal Collection',
    tagline: 'For the day everything is about you',
    description:
      'Heirloom-grade bridal blouses crafted for South Indian weddings — rich zari, stone and cut-bead work, engineered to sit perfectly with your saree, lehenga or half-saree.',
    accent: '#6E1A28',
    countLabel: '15+ bridal designs',
  },
  {
    id: 'aari',
    name: 'Aari Collection',
    tagline: 'The patience of the needle',
    description:
      'Fine Aari embroidery worked by hand — floral trails, Mughal motifs and contemporary line work in silk and metallic threads on breathable bases.',
    accent: '#8A5A2B',
    countLabel: '20+ Aari designs',
  },
  {
    id: 'traditional',
    name: 'Traditional Collection',
    tagline: 'Roots, refined',
    description:
      'Temple borders, kundan accents and classic South Indian silhouettes reimagined for everyday celebration and family functions.',
    accent: '#9A7B34',
    countLabel: '18+ traditional designs',
  },
  {
    id: 'designer',
    name: 'Designer Collection',
    tagline: 'Statement craft',
    description:
      'Editorial, fashion-forward blouses — asymmetric necks, sculpted sleeves and mixed-media embroidery for receptions and couture moments.',
    accent: '#7A3B52',
    countLabel: '12+ designer designs',
  },
  {
    id: 'custom',
    name: 'Custom Collection',
    tagline: 'Drawn from your imagination',
    description:
      'Fully bespoke blouses — share a reference, a colour story or a dream, and we translate it into a made-to-measure piece with front, back and sleeve exploration.',
    accent: '#3F6B5E',
    countLabel: 'Made to order',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'royal-maghizham-bridal',
    name: 'Royal Magizham Bridal Blouse',
    collectionId: 'bridal',
    category: 'Bridal',
    summary: 'Burnt-gold zari bridal blouse with a sculpted keyhole back.',
    description:
      'A signature bridal piece in deep burgundy raw silk, hand-laid with burnt-gold zari vines, cut-bead highlights and a sculpted keyhole back finished with tasselled dori.',
    priceFrom: 2500,
    customizable: true,
    featured: true,
    specs: {
      neck: 'High neck with keyhole cut-out and dori',
      sleeve: 'Elbow length with zari cuff',
      work: ['Zari', 'Cut beads', 'Sequins'],
      fabric: 'Raw silk',
    },
  },
  {
    id: 'kanchi-mahal-bridal',
    name: 'Kanchi Mahal Bridal Blouse',
    collectionId: 'bridal',
    category: 'Bridal',
    summary: 'Kanchipuram-inspired bridal blouse with temple-border sleeves.',
    description:
      'A regal bridal blouse drawing on Kanchipuram motifs — temple-border sleeves, stone-studded pallu line and a closed high neck for a timeless bridal silhouette.',
    priceFrom: 2500,
    customizable: true,
    featured: true,
    specs: {
      neck: 'Closed high neck',
      sleeve: 'Three-quarter with temple border',
      work: ['Stone', 'Zari', 'Kundan'],
      fabric: 'Kanchipuram silk',
    },
  },
  {
    id: 'malli-aari',
    name: 'Malli Aari Blouse',
    collectionId: 'aari',
    category: 'Aari',
    summary: 'Delicate jasmine-trail Aari embroidery on a soft cotton-silk base.',
    description:
      'A breathable cotton-silk blouse traced with hand Aari jasmine vines in pastel silk thread — light enough for summer functions, detailed enough to be noticed.',
    priceFrom: 650,
    customizable: true,
    featured: true,
    specs: {
      neck: 'Round neck',
      sleeve: 'Short with floral trail',
      work: ['Aari', 'Silk thread'],
      fabric: 'Cotton-silk',
    },
  },
  {
    id: 'mayil-aari',
    name: 'Mayil Aari Blouse',
    collectionId: 'aari',
    category: 'Aari',
    summary: 'Peacock-feather Aari motif with metallic thread accents.',
    description:
      'A celebratory Aari piece featuring a peacock-feather centre motif and metallic-thread filler work across the yoke and sleeves.',
    priceFrom: 650,
    customizable: true,
    specs: {
      neck: 'V-neck',
      sleeve: 'Elbow length',
      work: ['Aari', 'Metallic thread'],
      fabric: 'Art silk',
    },
  },
  {
    id: 'temple-thread-traditional',
    name: 'Temple Thread Traditional Blouse',
    collectionId: 'traditional',
    category: 'Traditional',
    summary: 'Classic temple-border traditional blouse in bottle green.',
    description:
      'A faithful traditional silhouette in bottle green with a contrast zari temple border and a simple round neck — the everyday celebration staple.',
    customizable: false,
    specs: {
      neck: 'Round neck',
      sleeve: 'Three-quarter',
      work: ['Zari border'],
      fabric: 'Pure silk',
    },
  },
  {
    id: 'kundan-langas-traditional',
    name: 'Kundan Langas Traditional Blouse',
    collectionId: 'traditional',
    category: 'Traditional',
    summary: 'Kundan-button traditional blouse with subtle coin work.',
    description:
      'A warm maroon traditional blouse finished with kundan buttons down the back and fine coin work along the hem — understated and graceful.',
    customizable: true,
    specs: {
      neck: 'Boat neck',
      sleeve: 'Half sleeve',
      work: ['Kundan', 'Coin work'],
      fabric: 'Silk blend',
    },
  },
  {
    id: 'sculpted-arc-designer',
    name: 'Sculpted Arc Designer Blouse',
    collectionId: 'designer',
    category: 'Designer',
    summary: 'Asymmetric sculpted-neck designer blouse with mixed media.',
    description:
      'An editorial designer piece: asymmetric sculpted neckline, mixed-media embroidery combining matte thread and high-shine stones for reception glamour.',
    priceFrom: 2500,
    customizable: true,
    featured: true,
    specs: {
      neck: 'Asymmetric sculpted neck',
      sleeve: 'Capelet sleeve',
      work: ['Stones', 'Thread', 'Cut beads'],
      fabric: 'Dupion silk',
    },
  },
  {
    id: 'ribbon-line-designer',
    name: 'Ribbon Line Designer Blouse',
    collectionId: 'designer',
    category: 'Designer',
    summary: 'Contemporary line-work designer blouse with ribbon tie.',
    description:
      'A modern designer blouse with clean embroidered line work and a ribbon-tie back — fashion-forward yet wearable.',
    customizable: true,
    specs: {
      neck: 'Sweetheart',
      sleeve: 'Sleeveless',
      work: ['Thread work', 'Ribbon'],
      fabric: 'Crepe',
    },
  },
  {
    id: 'made-to-measure-custom',
    name: 'Made-to-Measure Bridal',
    collectionId: 'custom',
    category: 'Custom',
    summary: 'Fully bespoke bridal blouse drawn from your reference.',
    description:
      'Begin with a reference image, a colour story or a sketch. We create a made-to-measure bridal blouse with front, back and sleeve exploration and unlimited consultation.',
    customizable: true,
    featured: true,
    specs: {
      neck: 'Custom',
      sleeve: 'Custom',
      work: ['Your choice'],
      fabric: 'Your choice',
    },
  },
  {
    id: 'heritage-recreate-custom',
    name: 'Heritage Recreation',
    collectionId: 'custom',
    category: 'Custom',
    summary: 'Recreate a family heirloom blouse, faithfully.',
    description:
      'Bring a grandmother’s or mother’s treasured blouse and we will faithfully recreate and re-engineer it to your measurements while preserving its story.',
    customizable: true,
    specs: {
      neck: 'Recreated',
      sleeve: 'Recreated',
      work: ['Recreated'],
      fabric: 'Recreated / matched',
    },
  },
];

export function getCollection(id: CollectionId): Collection {
  const c = COLLECTIONS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown collection: ${id}`);
  return c;
}

export function getProductsByCollection(id: CollectionId): Product[] {
  return PRODUCTS.filter((p) => p.collectionId === id);
}

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getFeatured(): Product[] {
  return PRODUCTS.filter((p) => p.featured);
}
