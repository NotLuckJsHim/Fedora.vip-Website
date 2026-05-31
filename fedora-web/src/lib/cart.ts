import type { Product, ProductId } from '../types';
import { getProduct } from '../types';

export const CART_STORAGE_KEY = 'fedora_cart';

export interface CartLine {
  id: ProductId;
  qty: number;
}

export function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line) =>
        line &&
        typeof line.id === 'string' &&
        typeof line.qty === 'number' &&
        line.qty > 0,
    );
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
}

export function cartItemCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => {
    const product = getProduct(line.id);
    return sum + product.price * line.qty;
  }, 0);
}

export function lineToKomerzaItems(lines: CartLine[]) {
  return lines
    .map((line) => {
      const product = getProduct(line.id);
      const { productId, variantId } = product.komerza;
      if (!productId?.trim() || !variantId?.trim()) return null;
      return {
        productId,
        variantId,
        quantity: line.qty,
      };
    })
    .filter(Boolean) as { productId: string; variantId: string; quantity: number }[];
}

export function enrichLine(line: CartLine): CartLine & { product: Product } {
  return { ...line, product: getProduct(line.id) };
}
