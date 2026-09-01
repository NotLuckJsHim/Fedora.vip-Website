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
    navigate('/product/premium?checkout=cart');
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
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-50">Your cart</h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {itemCount} item{itemCount === 1 ? '' : 's'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="nav-icon-btn"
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
                  <p className="mt-1 text-xs text-zinc-500">Add Fedora Premium to get started.</p>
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
                        className="cart-line__link"
                      >
                        <div className="cart-line__media">
                          <img
                            src={product.media.banner}
                            alt=""
                            className="cart-line__banner"
                            onError={(e) => {
                              e.currentTarget.src = '/fedora-logo-nobg.png';
                            }}
                          />
                          <div className="cart-line__shade" aria-hidden />
                          <div className="cart-line__panel">
                            <div className="cart-line__info">
                              <p className="cart-line__name">{product.name}</p>
                              <p className="cart-line__meta">{product.tagline}</p>
                              <p className="cart-line__price">${product.price.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      </Link>

                      <div className="cart-line__actions">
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
                        <p className="cart-line__total">${(product.price * qty).toFixed(2)}</p>
                        <button
                          type="button"
                          onClick={() => removeItem(id)}
                          className="cart-line__remove"
                          aria-label={`Remove ${product.name}`}
                        >
                          <Icons.X size={15} />
                        </button>
                      </div>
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
                    <span className="font-display text-xl text-brand">${subtotal.toFixed(2)}</span>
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
