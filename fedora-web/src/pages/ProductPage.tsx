import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ProductVisualColumn } from '../components/product/ProductVisualColumn';
import { Icons } from '../components/Icons';
import { PageShell } from '../components/ui/PageShell';
import { useCart } from '../context/CartContext';
import { DISCORD_URL } from '../lib/config';
import { easeOut } from '../lib/motion';
import { PRODUCTS, getProduct, type ProductId } from '../types';

const ids: ProductId[] = ['script-hub', 'external', 'bundle'];

export default function ProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const { addItem } = useCart();
  const product = ids.includes(productId as ProductId) ? getProduct(productId as ProductId) : null;

  if (!product) {
    return <Navigate to="/store" replace />;
  }

  const related = PRODUCTS.filter((p) => p.id !== product.id);
  const savings = product.compareAt - product.price;

  return (
    <PageShell>
      <section className="product-hero-band pt-28 pb-10 sm:pt-32 sm:pb-12">
        <div className="container-main">
          <nav className="product-crumb-nav">
            <Link to="/" className="transition-colors hover:text-zinc-200">
              Home
            </Link>
            <Icons.ArrowRight size={12} className="opacity-40" />
            <Link to="/store" className="transition-colors hover:text-zinc-200">
              Store
            </Link>
            <Icons.ArrowRight size={12} className="opacity-40" />
            <span className="font-medium text-zinc-200">{product.name}</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: easeOut }}
            className="product-hero-grid mt-8"
          >
            <ProductVisualColumn product={product} />

            <aside className="product-buy-panel">
              {product.featured && savings > 0 && (
                <span className="product-save-badge">
                  <Icons.Star size={12} />
                  Save ${savings.toFixed(2)}
                </span>
              )}

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
                {product.tagline}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
                {product.name}
              </h1>

              <div className="product-price-row mt-4">
                <p className="product-price">${product.price.toFixed(2)}</p>
                <p className="product-price-compare">${product.compareAt.toFixed(2)}</p>
                <span className="product-price-note">one-time · lifetime</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-400">{product.description}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="pill pill-active pill-with-icon">
                  <Icons.Zap size={13} className="pill-icon" aria-hidden />
                  Instant delivery
                </span>
                <span className="pill pill-with-icon">
                  <Icons.Shield size={13} className="pill-icon" aria-hidden />
                  Secure checkout
                </span>
                <span className="pill pill-with-icon">
                  <Icons.Shop size={13} className="pill-icon" aria-hidden />
                  Komerza
                </span>
              </div>

              <ul className="product-features mt-6">
                {product.highlights.map((item) => (
                  <li key={item}>
                    <Icons.Check size={14} className="text-brand" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="product-cta-stack mt-8">
                <Link
                  to={`/checkout/${product.id}`}
                  className="btn-primary w-full justify-center py-3.5 text-base"
                >
                  <Icons.Shop size={18} />
                  Purchase now — ${product.price.toFixed(2)}
                  <Icons.ArrowRight size={16} />
                </Link>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full justify-center py-3"
                >
                  <Icons.Message size={18} />
                  Questions? Ask on Discord
                </a>
                <button
                  type="button"
                  onClick={() => addItem(product.id)}
                  className="product-add-cart-link"
                >
                  Add to cart instead
                </button>
              </div>

              <ul className="product-trust-row mt-6">
                <li>
                  <Icons.Check size={14} className="text-emerald-400" />
                  Lifetime license
                </li>
                <li>
                  <Icons.Check size={14} className="text-emerald-400" />
                  Key in minutes
                </li>
                <li>
                  <Icons.Check size={14} className="text-emerald-400" />
                  Discord support
                </li>
              </ul>
            </aside>
          </motion.div>
        </div>
      </section>

      <section className="section-soft py-14 sm:py-16">
        <div className="container-main">
          <p className="section-label">
            <Icons.Check size={14} className="text-brand" />
            Everything included
          </p>
          <p className="mt-2 max-w-xl text-sm text-zinc-500">
            One purchase, full access — no subscriptions or hidden fees.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {product.features.map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: easeOut }}
                className="product-detail-card"
              >
                <span className="product-detail-card__icon">
                  <Icons.Check size={16} />
                </span>
                <span className="text-sm text-zinc-300">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="pb-20 pt-4">
          <div className="container-main">
            <p className="section-label">
              <Icons.Shop size={14} className="text-brand" />
              More from Fedora
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  className="product-related-card card card-interactive"
                >
                  <div className="product-related-card__thumb">
                    <img src={p.media.banner} alt="" onError={(e) => { e.currentTarget.src = '/fedora-logo-nobg.png'; }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand">
                      {p.tagline}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-zinc-100">
                      {p.name}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-500">
                      <span className="font-semibold text-zinc-300">${p.price.toFixed(2)}</span>
                      <span className="ml-2 text-zinc-600 line-through">${p.compareAt.toFixed(2)}</span>
                    </p>
                  </div>
                  <span className="product-related-card__cta">
                    View
                    <Icons.ArrowRight size={16} />
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link to="/store" className="text-sm text-brand hover:underline">
                ← Back to store
              </Link>
            </p>
          </div>
        </section>
      )}
    </PageShell>
  );
}
