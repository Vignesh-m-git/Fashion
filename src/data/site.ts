/**
 * Site-wide configuration for Fashion Outfits.
 *
 * IMPORTANT (business rules):
 *  - The WhatsApp number is intentionally LEFT EMPTY. Do not invent a phone
 *    number. The business must supply it (with country code, digits only).
 *    Until then, the WhatsApp action gracefully falls back to Instagram.
 *  - Prices shown elsewhere are INDICATIVE starting points only and must be
 *    confirmed with the atelier before any order.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  /** Canonical production domain (no trailing slash). Replace before launch. */
  url: string;
  location: {
    village: string;
    town: string;
    district: string;
    state: string;
    country: string;
  };
  contact: {
    /** Digits only, international format, e.g. "919876543210". Empty = not set. */
    whatsappNumber: string;
    instagram: string;
    instagramHandle: string;
    email: string;
  };
  nav: NavItem[];
  indicativePricing: {
    simpleAariFrom: number;
    bridalFrom: number;
    note: string;
    currency: string;
  };
  /** True only when real product photography has been supplied. */
  hasRealPhotography: boolean;
}

export const SITE: SiteConfig = {
  name: 'Fashion Outfits',
  legalName: 'Fashion Outfits',
  tagline: 'Bridal & Designer Blouse Atelier',
  description:
    'Fashion Outfits is a Tamil Nadu atelier specialising in bridal blouses, Aari embroidery, traditional and designer blouses, and fully customised bridal outfits — handcrafted in Keelapatti, Srivilliputhur.',
  url: 'https://fashionoutfits.example',
  location: {
    village: 'Keelapatti',
    town: 'Srivilliputhur',
    district: 'Virudhunagar',
    state: 'Tamil Nadu',
    country: 'India',
  },
  contact: {
    whatsappNumber: '',
    instagram: 'https://www.instagram.com/fashion_._outfits/',
    instagramHandle: 'fashion_._outfits',
    email: '',
  },
  nav: [
    { label: 'Story', href: '#story' },
    { label: 'Collections', href: '#collections' },
    { label: 'Designs', href: '#designs' },
    { label: 'Craft', href: '#craft' },
    { label: 'Bridal', href: '#bridal' },
    { label: 'Enquire', href: '#enquire' },
  ],
  indicativePricing: {
    simpleAariFrom: 650,
    bridalFrom: 2500,
    note: 'Indicative starting prices. Final pricing depends on design complexity, fabric, and embroidery. Confirm with the atelier before ordering.',
    currency: 'INR',
  },
  hasRealPhotography: false,
};

export const LOCATION_LINE = `${SITE.location.village}, ${SITE.location.town}, ${SITE.location.state}, ${SITE.location.country}`;
