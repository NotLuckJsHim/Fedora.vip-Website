import { PRODUCTS, type Product } from '../types';

/** Match a Komerza line-item name to a Fedora store product for visuals. */
export function matchLicenseProduct(hint: string): Product | undefined {
  const h = hint.toLowerCase().trim();
  return PRODUCTS.find((p) => {
    const name = p.name.toLowerCase();
    if (h === name || h.includes(name)) return true;
    if (p.id === 'script-hub' && (h.includes('script') || h.includes('hub'))) return true;
    if (p.id === 'external' && h.includes('external')) return true;
    if (p.id === 'bundle' && h.includes('bundle')) return true;
    return false;
  });
}
