import { getKomerzaIds } from './lib/komerzaIds';

export type ProductId = 'premium';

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
  /** Show supported games grid on product page */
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
    id: 'premium',
    name: 'Fedora Premium',
    tagline: 'Lifetime access',
    description:
      'Huge script library, fast execution, and frequent updates — one premium hub for your favorite Roblox games.',
    price: 9.99,
    compareAt: 19.99,
    featured: true,
    showSupportedGames: true,
    media: {
      banner: '/products/premium-banner.jpg',
      preview: '/products/premium-banner.jpg',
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
    komerza: getKomerzaIds('premium'),
  },
];

export function getProduct(id: ProductId) {
  return PRODUCTS.find((p) => p.id === id)!;
}

/** Old product URLs from before the single-product store. */
export const LEGACY_PRODUCT_IDS: Record<string, ProductId> = {
  'script-hub': 'premium',
  external: 'premium',
  bundle: 'premium',
};

export function resolveProductId(id: string | undefined): ProductId | null {
  if (!id) return null;
  if (id === 'premium') return 'premium';
  return LEGACY_PRODUCT_IDS[id] ?? null;
}
