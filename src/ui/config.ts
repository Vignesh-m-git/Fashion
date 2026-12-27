/** Typed reader for the build-time config embedded in every page (#fo-config). */
import type { ViewKind } from '../data/catalog';

export interface ExplorerView {
  src: string;
  alt: string;
}

export interface ExplorerProduct {
  id: string;
  name: string;
  category: string;
  collectionName: string;
  url: string;
  priceLabel: string;
  description: string;
  specs: { neck: string; sleeve: string; work: string[]; fabric: string };
  views: Record<ViewKind, ExplorerView>;
  customizable: boolean;
}

export interface FoConfig {
  whatsappNumber: string;
  instagram: string;
  instagramHandle: string;
  products: ExplorerProduct[];
}

let cached: FoConfig | null = null;

export function readConfig(): FoConfig {
  if (cached) return cached;
  const el = document.getElementById('fo-config');
  if (!el?.textContent) {
    cached = { whatsappNumber: '', instagram: '', instagramHandle: '', products: [] };
    return cached;
  }
  cached = JSON.parse(el.textContent) as FoConfig;
  return cached;
}
