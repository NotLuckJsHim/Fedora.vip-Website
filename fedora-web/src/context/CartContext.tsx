import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  cartItemCount,
  cartSubtotal,
  enrichLine,
  loadCart,
  saveCart,
  type CartLine,
} from '../lib/cart';
import type { ProductId } from '../types';

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  isOpen: boolean;
  toast: string | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (id: ProductId, qty?: number, opts?: { silent?: boolean }) => void;
  removeItem: (id: ProductId) => void;
  setQty: (id: ProductId, qty: number) => void;
  changeQty: (id: ProductId, delta: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart());
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveCart(lines);
  }, [lines]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const persist = useCallback((next: CartLine[]) => {
    setLines(next);
  }, []);

  const addItem = useCallback(
    (id: ProductId, qty = 1, opts?: { silent?: boolean }) => {
      const addQty = qty > 0 ? qty : 1;
      setLines((prev) => {
        const existing = prev.find((l) => l.id === id);
        if (existing) {
          return prev.map((l) =>
            l.id === id ? { ...l, qty: l.qty + addQty } : l,
          );
        }
        return [...prev, { id, qty: addQty }];
      });
      if (!opts?.silent) {
        setToast('Added to cart');
        setIsOpen(true);
      }
    },
    [],
  );

  const removeItem = useCallback((id: ProductId) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const setQty = useCallback(
    (id: ProductId, qty: number) => {
      if (qty < 1) {
        removeItem(id);
        return;
      }
      setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty } : l)));
    },
    [removeItem],
  );

  const changeQty = useCallback(
    (id: ProductId, delta: number) => {
      setLines((prev) => {
        const line = prev.find((l) => l.id === id);
        if (!line) return prev;
        const nextQty = line.qty + delta;
        if (nextQty < 1) return prev.filter((l) => l.id !== id);
        return prev.map((l) => (l.id === id ? { ...l, qty: nextQty } : l));
      });
    },
    [],
  );

  const clearCart = useCallback(() => persist([]), [persist]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      itemCount: cartItemCount(lines),
      subtotal: cartSubtotal(lines),
      isOpen,
      toast,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((o) => !o),
      addItem,
      removeItem,
      setQty,
      changeQty,
      clearCart,
    }),
    [lines, isOpen, toast, addItem, removeItem, setQty, changeQty, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function useCartLinesWithProducts() {
  const { lines } = useCart();
  return useMemo(() => lines.map(enrichLine), [lines]);
}
