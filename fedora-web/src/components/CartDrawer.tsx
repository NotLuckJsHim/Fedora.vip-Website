import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icons } from './Icons';
import { useCart, useCartLinesWithProducts } from '../context/CartContext';

export function CartDrawer() {
  const navigate = useNavigate();
  const { isOpen, closeCart, itemCount, subtotal, changeQty, removeItem, toast } = useCart();
  const lines = useCartLinesWithProducts();

  function goCheckout() {
    if (itemCount === 0) return;
    closeCart();
    navigate('/checkout');
  }

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="cart-toast"
          >
            <Icons.Check size={16} className="text-brand" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.button
            type="button"
            aria-label="Close cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="cart-overlay"
            onClick={closeCart}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="cart-drawer"
            aria-label="Shopping cart"
          >
            <header className="cart-drawer__head">
              <h2 className="font-display text-lg font-bold text-zinc-50">
                Cart ({itemCount})
              </h2>
              <button
                type="button"
                onClick={closeCart}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:text-zinc-100"
                aria-label="Close"
              >
                <Icons.X size={18} />
              </button>
            </header>

            <div className="cart-drawer__scroll">
              {lines.length === 0 ? (
                <div className="cart-empty">
                  <span className="icon-box-lg mx-auto">
                    <Icons.Shop size={26} />
                  </span>
                  <p className="mt-4 text-sm font-medium text-zinc-300">Your cart is empty</p>
                  <p className="mt-1 text-xs text-zinc-500">Add Script Hub, External, or the bundle.</p>
                  <Link to="/store" onClick={closeCart} className="btn-primary mt-6 inline-flex">
                    Browse store
                  </Link>
                </div>
              ) : (
                <ul className="cart-drawer__items">
                  {lines.map(({ id, qty, product }) => (
                    <li key={id} className="cart-line">
                      <Link
                        to={`/product/${id}`}
                        onClick={closeCart}
                        className="cart-line__thumb"
                      >
                        <img src="/fedora-logo-nobg.png" alt="" />
                      </Link>
                      <div className="cart-line__body">
                        <Link
                          to={`/product/${id}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-zinc-100 hover:text-brand"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-zinc-500">{product.tagline}</p>
                        <p className="mt-1 text-sm font-bold text-zinc-200">
                          ${(product.price * qty).toFixed(2)}
                          {qty > 1 && (
                            <span className="font-normal text-zinc-500">
                              {' '}
                              · ${product.price.toFixed(2)} each
                            </span>
                          )}
                        </p>
                        <div className="cart-line__qty">
                          <button
                            type="button"
                            onClick={() => changeQty(id, -1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(id, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(id)}
                        className="cart-line__remove"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Icons.X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <footer className="cart-drawer__foot">
                <div className="cart-drawer__totals">
                  <div className="flex justify-between text-sm text-zinc-400">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-base font-semibold text-zinc-100">
                    <span>Total</span>
                    <span className="font-display text-xl">${subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <button type="button" onClick={goCheckout} className="btn-primary w-full justify-center py-3">
                  <Icons.Shield size={18} />
                  Checkout
                </button>
                <p className="mt-2 text-center text-[10px] text-zinc-600">
                  Secure payment via Komerza
                </p>
              </footer>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
