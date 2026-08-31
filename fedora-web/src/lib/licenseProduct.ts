import { PRODUCTS, type Product } from '../types';

/** Match a Komerza line-item name to a Fedora store product for visuals. */
export function matchLicenseProduct(hint: string): Product | undefined {
  const h = hint.toLowerCase().trim();
  return PRODUCTS.find((p) => {
    const name = p.name.toLowerCase();
    if (h === name || h.includes(name)) return true;
    if (h.includes('premium') || h.includes('fedora') || h.includes('script') || h.includes('hub'))
      return true;
    return false;
  });
}
