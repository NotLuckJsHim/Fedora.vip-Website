export type ProductId = 'script-hub' | 'external' | 'bundle';

export interface ProductMedia {
  /** Top hero / product banner */
  banner: string;
  /** Second shot — menu or in-product UI */
  preview: string;
}

export interface Product {
  id: ProductId;
  name: string;
  tagline: string;
  description: string;
  price: number;
  compareAt: number;
  featured?: boolean;
  perks: string[];
  highlights: string[];
  features: string[];
  media: ProductMedia;
  /** Script Hub & bundle — show supported games grid on product page */
  showSupportedGames?: boolean;
  /** IDs from your Komerza dashboard — required for checkout */
  komerza: {
    productId: string;
    variantId: string;
  };
}

export const POPULAR_GAMES = [
  'Blox Fruits',
  'Da Hood',
  'Rivals',
  'DOORS',
  'BedWars',
  'Blade Ball',
  'Arsenal',
  'Pet Sim 99',
  'The Strongest Battlegrounds',
  'Deepwoken',
  'Fisch',
  'Grow a Garden',
] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'script-hub',
    name: 'Script Hub',
    tagline: 'Lifetime access',
    description:
      'Huge script library, fast execution, and frequent updates — one hub for your favorite Roblox games.',
    price: 9.99,
    compareAt: 19.99,
    showSupportedGames: true,
    media: {
      banner: '/products/script-hub-banner.png',
      preview: '/products/script-hub-menu.png',
    },
    perks: ['Lifetime license', 'Auto updates', 'Priority support'],
    highlights: [
      'Large script library with regular updates',
      'Clean in-game UI and quick load times',
      'Search by game — one hub for everything',
    ],
    features: [
      'Lifetime license — pay once, keep forever',
      'Auto updates when games patch',
      'Priority Discord support',
      'Instant key delivery after purchase',
    ],
    komerza: {
      productId: '',
      variantId: '',
    },
  },
  {
    id: 'external',
    name: 'External',
    tagline: 'Lifetime access',
    description:
      'Low-latency external with a stable loader — built for performance and control in competitive games.',
    price: 9.99,
    compareAt: 19.99,
    media: {
      banner: '/products/external-banner.png',
      preview: '/products/external-menu.png',
    },
    perks: ['Lifetime license', 'Low latency', 'Secure loader'],
    highlights: [
      'Low-latency overlay built for performance',
      'Stable loader with secure authentication',
      'Optimized for competitive Roblox games',
    ],
    features: [
      'Lifetime license — pay once, keep forever',
      'Secure loader and account protection',
      'Regular performance patches',
      'Instant key delivery after purchase',
    ],
    komerza: {
      productId: '',
      variantId: '',
    },
  },
  {
    id: 'bundle',
    name: 'Fedora Bundle',
    tagline: 'Best value',
    description:
      'Script Hub and External together. One lifetime key, full stack — save $5 vs buying separately.',
    price: 14.99,
    compareAt: 19.99,
    featured: true,
    showSupportedGames: true,
    media: {
      banner: '/products/bundle-banner.png',
      preview: '/products/bundle-menu.png',
    },
    perks: ['Both products', 'Save $5', 'Single key bundle'],
    highlights: [
      'Script Hub + External unlocked together',
      'Save $5 vs buying each product separately',
      'One key, full access to everything',
    ],
    features: [
      'Everything in Script Hub and External',
      'Single lifetime bundle key',
      'Best value for long-term players',
      'Priority support on Discord',
    ],
    komerza: {
      productId: '',
      variantId: '',
    },
  },
];

export function getProduct(id: ProductId) {
  return PRODUCTS.find((p) => p.id === id)!;
}
