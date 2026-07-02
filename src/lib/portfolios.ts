// Portfolio data — replace cover/photo paths with your own images in public/assets/
export interface Portfolio {
  slug: string;
  title: string;
  coverImage: string;
  images: string[];
}

const ASSETS = [
  '/assets/portrait_fashion.png',
  '/assets/commercial_branding.png',
  '/assets/landscape_adventure.png',
  '/assets/hero_cinematic.png',
];

function cycle(offset = 0): string[] {
  return Array.from({ length: 8 }, (_, i) => ASSETS[(i + offset) % ASSETS.length]);
}

export const portfolios: Portfolio[] = [
  { slug: 'editorial-beauty',  title: 'EDITORIAL BEAUTY',  coverImage: ASSETS[0], images: cycle(0) },
  { slug: 'glamour',           title: 'GLAMOUR',           coverImage: ASSETS[1], images: cycle(1) },
  { slug: 'natural-beauty-i',  title: 'NATURAL BEAUTY I',  coverImage: ASSETS[2], images: cycle(2) },
  { slug: 'natural-beauty-ii', title: 'NATURAL BEAUTY II', coverImage: ASSETS[3], images: cycle(3) },
  { slug: 'fashion-i',         title: 'FASHION I',         coverImage: ASSETS[0], images: cycle(1) },
  { slug: 'fashion-ii',        title: 'FASHION II',        coverImage: ASSETS[1], images: cycle(2) },
  { slug: 'hair',              title: 'HAIR',              coverImage: ASSETS[2], images: cycle(3) },
  { slug: 'lifestyle',         title: 'LIFESTYLE',         coverImage: ASSETS[3], images: cycle(0) },
  { slug: 'advertising',       title: 'ADVERTISING',       coverImage: ASSETS[0], images: cycle(2) },
];

export function getPortfolioBySlug(slug: string): Portfolio | undefined {
  return portfolios.find((p) => p.slug === slug);
}
