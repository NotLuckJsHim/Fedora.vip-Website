import { useCallback, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckoutModal } from '../components/checkout/CheckoutModal';
import { ProductImageGallery } from '../components/product/ProductImageGallery';
import { SupportedGamesGrid } from '../components/product/SupportedGamesGrid';
import { Icons } from '../components/Icons';
import { PageShell } from '../components/ui/PageShell';
import { useCart, useCartLinesWithProducts } from '../context/CartContext';
import { lineToKomerzaItems } from '../lib/cart';
import { DISCORD_URL } from '../lib/config';
import { isKomerzaConfigured, openKomerzaCheckout } from '../lib/komerza';
import {
  fadeUpItem,
  springSoft,
  stagger,
  staggerSlow,
  viewport,
} from '../lib/motion';
import { getProduct, resolveProductId } from '../types';

const trustItems = [
  { icon: Icons.Zap, label: 'Instant key delivery' },
  { icon: Icons.Shield, label: 'Secure checkout' },
  { icon: Icons.License, label: 'Lifetime license' },
  { icon: Icons.Message, label: 'Discord support' },
];

export default function ProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem, lines: cartLinesRaw } = useCart();
  const cartLines = useCartLinesWithProducts();

  const resolvedId = resolveProductId(productId);
  const product = resolvedId ? getProduct(resolvedId) : null;

  const checkoutMode = searchParams.get('checkout');
  const checkoutOpen = checkoutMode === '1' || checkoutMode === 'cart';
  const isCartCheckout = checkoutMode === 'cart';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const closeCheckout = useCallback(() => {
    setSearchParams({}, { replace: true });
    setError('');
  }, [setSearchParams]);

  const openCheckout = useCallback(() => {
    setSearchParams({ checkout: '1' }, { replace: true });
  }, [setSearchParams]);

  if (!product) {
    return <Navigate to="/store" replace />;
  }

  if (productId && productId !== product.id) {
    return <Navigate to={`/product/${product.id}`} replace />;
  }

  const savings = product.compareAt - product.price;
  const discount = Math.round((savings / product.compareAt) * 100);

  const checkoutTotal = isCartCheckout
    ? cartLines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
    : product.price;

  const checkoutTitle = isCartCheckout
    ? `Cart · ${cartLines.length} item${cartLines.length === 1 ? '' : 's'}`
    : product.name;

  const checkoutSubtitle = isCartCheckout
    ? cartLines.map((l) => l.product.name).join(', ')
    : `${product.tagline} · Lifetime key`;

  const komerzaItems = isCartCheckout
    ? lineToKomerzaItems(cartLinesRaw)
    : [
        {
          productId: product.komerza.productId,
          variantId: product.komerza.variantId,
          quantity: 1,
        },
      ];

  const komerzaReady =
    komerzaItems.length > 0 &&
    (isCartCheckout
      ? komerzaItems.length === cartLines.length
      : isKomerzaConfigured(product.komerza.productId, product.komerza.variantId));

  const missingKomerza = isCartCheckout && komerzaItems.length < cartLines.length;

  async function handleCheckout(_email: string) {
    if (!komerzaReady) {
      setError(
        missingKomerza
          ? 'Some cart items are missing Komerza IDs.'
          : 'Checkout is not configured yet.',
      );
      return;
    }

    setError('');
    setLoading(true);

    try {
      const result = await openKomerzaCheckout({
        items: komerzaItems,
        theme: 'dark',
      });

      if (result && 'success' in result && result.success === false) {
        setError(result.message ?? 'Checkout could not be started.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open checkout.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell>
      <section className={`product-page pt-28 pb-20 sm:pt-32 sm:pb-28 ${checkoutOpen ? 'product-page--dimmed' : ''}`}>
        <div className="product-page__bg" aria-hidden />

        <div className="container-main relative z-[1]">
          <motion.nav
            className="product-page__crumbs"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Link to="/">Home</Link>
            <Icons.ArrowRight size={12} className="opacity-40" />
            <Link to="/store">Store</Link>
            <Icons.ArrowRight size={12} className="opacity-40" />
            <span>{product.name}</span>
          </motion.nav>

          <div className="product-page__layout mt-8">
            <motion.div
              className="product-page__main"
              variants={staggerSlow}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={fadeUpItem} className="product-page__media">
                <ProductImageGallery product={product} thumbsPlacement="below" />
              </motion.div>

              <motion.div variants={fadeUpItem} className="product-page__intro">
                <div className="product-page__intro-top">
                  <span className="product-page__tag">
                    <Icons.License size={12} />
                    {product.tagline}
                  </span>
                  <span className="product-page__intro-rating">
                    <span className="product-page__intro-stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Icons.Star key={i} size={13} />
                      ))}
                    </span>
                    <strong>4.9</strong>
                    <span>· 300+ sold</span>
                  </span>
                </div>

                <h1 className="product-page__title">{product.name}</h1>
                <p className="product-page__desc">{product.description}</p>

                <ul className="product-page__highlights">
                  {product.highlights.map((item) => (
                    <li key={item}>
                      <span className="product-page__highlight-icon">
                        <Icons.Check size={14} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {product.showSupportedGames && (
                <motion.div variants={fadeUpItem}>
                  <SupportedGamesGrid />
                </motion.div>
              )}

              <motion.div variants={fadeUpItem} className="product-page__included">
                <div className="product-page__included-head">
                  <p className="section-label mb-0">
                    <Icons.Layers size={14} className="text-brand" />
                    Everything included
                  </p>
                  <p className="product-page__included-sub">
                    One purchase — full access, no subscriptions.
                  </p>
                </div>
                <motion.ul
                  className="product-page__feature-grid"
                  variants={stagger}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewport}
                >
                  {product.features.map((feature) => (
                    <motion.li key={feature} variants={fadeUpItem} className="product-page__feature">
                      <span className="product-page__feature-icon">
                        <Icons.Check size={16} />
                      </span>
                      <span>{feature}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            </motion.div>

            <motion.aside
              className="product-page__sidebar"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="product-checkout">
                <div className="product-checkout__glow" aria-hidden />

                {product.featured && savings > 0 && (
                  <span className="product-checkout__deal">
                    <Icons.Star size={13} />
                    {discount}% off — save ${savings.toFixed(2)}
                  </span>
                )}

                <div className="product-checkout__price-block">
                  <div className="product-checkout__price-row">
                    <span className="product-checkout__price">${product.price.toFixed(2)}</span>
                    <span className="product-checkout__compare">${product.compareAt.toFixed(2)}</span>
                  </div>
                  <p className="product-checkout__price-note">One-time payment · lifetime access</p>
                </div>

                <div className="product-checkout__status store-product-card__status store-product-card__status--updated">
                  <span className="store-product-card__status-dot" aria-hidden />
                  Updated & in stock
                </div>

                <div className="product-checkout__actions">
                  <motion.div whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }} transition={springSoft}>
                    <button
                      type="button"
                      onClick={openCheckout}
                      className="product-checkout__buy btn-primary w-full justify-center py-3.5 text-[15px]"
                    >
                      <Icons.Shop size={18} />
                      Buy now — ${product.price.toFixed(2)}
                    </button>
                  </motion.div>

                  <button
                    type="button"
                    onClick={() => addItem(product.id)}
                    className="product-checkout__cart btn-secondary w-full justify-center py-3"
                  >
                    <Icons.Cart size={17} />
                    Add to cart
                  </button>

                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="product-checkout__discord"
                  >
                    <Icons.Message size={16} />
                    Questions? Ask on Discord
                  </a>
                </div>

                <ul className="product-checkout__trust">
                  {trustItems.map(({ icon: Icon, label }) => (
                    <li key={label}>
                      <Icon size={15} />
                      {label}
                    </li>
                  ))}
                </ul>

                <div className="product-checkout__perks">
                  {product.perks.map((perk) => (
                    <span key={perk} className="product-checkout__perk">
                      {perk}
                    </span>
                  ))}
                </div>
              </div>

              <Link to="/free" className="product-page__free-link card mt-4 flex items-center gap-3 p-4">
                <span className="icon-box-md shrink-0">
                  <Icons.Gift size={18} />
                </span>
                <span className="min-w-0 text-left">
                  <span className="block text-sm font-semibold text-zinc-100">Want it free?</span>
                  <span className="block text-xs text-zinc-500">Do tasks for a 24H key</span>
                </span>
                <Icons.ArrowRight size={16} className="ml-auto shrink-0 text-brand" />
              </Link>
            </motion.aside>
          </div>

          <motion.div
            className="product-page__footer-cta mt-14 text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={viewport}
          >
            <Link to="/store" className="btn-secondary inline-flex">
              <Icons.Shop size={16} />
              Back to store
            </Link>
          </motion.div>
        </div>
      </section>

      <CheckoutModal
        open={checkoutOpen && (!isCartCheckout || cartLines.length > 0)}
        onClose={closeCheckout}
        title={checkoutTitle}
        subtitle={checkoutSubtitle}
        thumb={product.media.banner}
        total={checkoutTotal}
        komerzaReady={komerzaReady}
        missingKomerza={missingKomerza}
        onSubmit={handleCheckout}
        loading={loading}
        error={error}
      />
    </PageShell>
  );
}
