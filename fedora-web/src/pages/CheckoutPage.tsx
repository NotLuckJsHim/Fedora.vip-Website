import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckoutFlowSteps } from '../components/CheckoutFlowSteps';
import { Icons } from '../components/Icons';
import { PageShell } from '../components/ui/PageShell';
import { useCart, useCartLinesWithProducts } from '../context/CartContext';
import { lineToKomerzaItems } from '../lib/cart';
import { DISCORD_URL } from '../lib/config';
import {
  clearKomerzaCheckoutArtifacts,
  isKomerzaConfigured,
  openKomerzaCheckout,
} from '../lib/komerza';
import { getProduct, type Product, type ProductId } from '../types';

const ids: ProductId[] = ['script-hub', 'external', 'bundle'];
const CHECKOUT_EMAIL_KEY = 'fedora_checkout_email';

function CartOrderSummary() {
  const lines = useCartLinesWithProducts();
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  return (
    <aside className="checkout-summary card h-fit p-5 sm:p-6 lg:col-span-2">
      <p className="section-label">
        <Icons.Shop size={14} className="text-brand" />
        Order summary ({lines.length} {lines.length === 1 ? 'item' : 'items'})
      </p>
      <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
        {lines.map(({ id, qty, product }) => (
          <li
            key={id}
            className="flex gap-3 border-b border-white/[0.06] pb-3 last:border-0 last:pb-0"
          >
            <div className="checkout-summary__thumb shrink-0">
              <img src="/fedora-logo-nobg.png" alt="" />
            </div>
            <div className="min-w-0 flex-1">
              <Link to={`/product/${id}`} className="text-sm font-semibold text-zinc-100 hover:text-brand">
                {product.name}
              </Link>
              <p className="text-xs text-zinc-500">
                Qty {qty} · ${product.price.toFixed(2)} each
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold text-zinc-200">
              ${(product.price * qty).toFixed(2)}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex justify-between border-t border-white/[0.06] pt-4">
        <span className="font-medium text-zinc-300">Total</span>
        <span className="font-display text-2xl font-bold text-zinc-50">${total.toFixed(2)}</span>
      </div>
      <p className="mt-4 rounded-xl border border-brand/20 bg-brand/5 px-3 py-2.5 text-xs leading-relaxed text-zinc-400">
        <Icons.Shield size={14} className="mb-1 inline text-brand" /> Payment via Komerza. Keys
        delivered to your email and dashboard.
      </p>
    </aside>
  );
}

function SingleOrderSummary({ product }: { product: Product }) {
  const savings = product.compareAt != null ? product.compareAt - product.price : 0;

  return (
    <aside className="checkout-summary card h-fit p-5 sm:p-6 lg:col-span-2">
      <p className="section-label">
        <Icons.Shop size={14} className="text-brand" />
        Order summary
      </p>
      <div className="mt-4 flex gap-4">
        <div className="checkout-summary__thumb">
          <img src="/fedora-logo-nobg.png" alt="" />
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to={`/product/${product.id}`}
            className="font-display text-base font-bold text-zinc-100 hover:text-brand"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-xs text-zinc-500">{product.tagline} · Lifetime</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
        {product.perks.map((perk) => (
          <li key={perk} className="flex items-center gap-2 text-xs text-zinc-400">
            <Icons.Check size={12} className="shrink-0 text-brand" />
            {perk}
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4 text-sm">
        {product.compareAt != null && (
          <>
            <div className="flex justify-between text-zinc-500">
              <span>Regular price</span>
              <span className="line-through">${product.compareAt.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-400">
              <span>You save</span>
              <span>−${savings.toFixed(2)}</span>
            </div>
          </>
        )}
        <div className="flex justify-between pt-1">
          <span className="font-medium text-zinc-300">Total</span>
          <span className="font-display text-2xl font-bold text-zinc-50">
            ${product.price.toFixed(2)}
          </span>
        </div>
      </div>
    </aside>
  );
}

export default function CheckoutPage() {
  const { productId } = useParams<{ productId?: string }>();
  const cart = useCart();
  const cartLines = useCartLinesWithProducts();

  const singleProduct =
    productId && ids.includes(productId as ProductId)
      ? getProduct(productId as ProductId)
      : null;

  const isCartMode = !singleProduct;
  const total = isCartMode
    ? cart.subtotal
    : singleProduct
      ? singleProduct.price
      : 0;

  const [email, setEmail] = useState(() => {
    try {
      return sessionStorage.getItem(CHECKOUT_EMAIL_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    clearKomerzaCheckoutArtifacts();
  }, []);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isCartMode && cartLines.length === 0) {
    return <Navigate to="/store" replace />;
  }

  if (!isCartMode && !singleProduct) {
    return (
      <PageShell>
        <section className="flex min-h-[60vh] flex-col items-center justify-center pt-24 text-center">
          <h1 className="font-display text-2xl font-bold text-zinc-50">Product not found</h1>
          <Link to="/store" className="btn-primary mt-6">
            Back to store
          </Link>
        </section>
      </PageShell>
    );
  }

  const komerzaItems = isCartMode
    ? lineToKomerzaItems(cart.lines)
    : singleProduct
      ? [
          {
            productId: singleProduct.komerza.productId,
            variantId: singleProduct.komerza.variantId,
            quantity: 1,
          },
        ]
      : [];

  const komerzaReady =
    komerzaItems.length > 0 &&
    (isCartMode
      ? komerzaItems.length === cart.lines.length
      : singleProduct
        ? isKomerzaConfigured(
            singleProduct.komerza.productId,
            singleProduct.komerza.variantId,
          )
        : false);

  const missingKomerza = isCartMode && komerzaItems.length < cart.lines.length;

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    const mail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setError('Enter a valid email — your key will be sent there.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the terms before continuing.');
      return;
    }
    if (!komerzaReady) {
      setError(
        missingKomerza
          ? 'Some cart items are missing Komerza IDs in src/types.ts.'
          : 'Add Komerza product and variant IDs in src/types.ts.',
      );
      return;
    }

    setError('');
    setLoading(true);

    try {
      sessionStorage.setItem(CHECKOUT_EMAIL_KEY, mail);
      const result = await openKomerzaCheckout({
        items: komerzaItems,
        theme: 'dark',
        email: mail,
        returnUrl: `${window.location.origin}/dashboard`,
      });

      if (result && 'success' in result && result.success === false) {
        setError(result.message ?? 'Checkout could not be started.');
        return;
      }

      if (isCartMode) {
        cart.clearCart();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open Komerza checkout.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="container-main max-w-5xl">
          <Link
            to={isCartMode ? '/store' : `/product/${singleProduct!.id}`}
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-200"
          >
            <Icons.ArrowRight size={14} className="rotate-180" />
            {isCartMode ? 'Back to store' : `Back to ${singleProduct!.name}`}
          </Link>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              {isCartMode
                ? `Pay for ${cart.itemCount} item${cart.itemCount === 1 ? '' : 's'} with Komerza.`
                : `Pay for ${singleProduct!.name} with Komerza — instant key delivery.`}
            </p>
          </motion.div>

          <div className="mt-8">
            <CheckoutFlowSteps activeStep={2} />
          </div>

          {(!komerzaReady || missingKomerza) && (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Add Komerza <code className="text-amber-100">productId</code> and{' '}
              <code className="text-amber-100">variantId</code> for each product in{' '}
              <code className="text-amber-100">src/types.ts</code>.
            </div>
          )}

          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            <form onSubmit={handleCheckout} className="card space-y-6 p-5 sm:p-6 lg:col-span-3">
              <div>
                <p className="section-label">
                  <Icons.Message size={14} className="text-brand" />
                  Email address
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Your license key and receipt are sent here. We pass this to Komerza so you
                  won&apos;t need to enter it again at payment.
                </p>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="you@email.com"
                  className="input mt-3"
                  autoComplete="email"
                  required
                  disabled={loading}
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-xs text-zinc-500">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    setError('');
                  }}
                  className="mt-0.5 rounded border-white/20 bg-white/5 text-brand focus:ring-brand/40"
                  disabled={loading}
                />
                <span>
                  I agree that digital keys are delivered instantly and understand the{' '}
                  <Link to="/faq" className="text-zinc-300 underline-offset-2 hover:underline">
                    refund policy
                  </Link>
                  .
                </span>
              </label>

              {error && (
                <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !komerzaReady}
                className="btn-primary w-full justify-center py-3 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Icons.Pulse size={18} className="animate-pulse" />
                    Opening Komerza…
                  </>
                ) : (
                  <>
                    <Icons.Shield size={18} />
                    Pay ${total.toFixed(2)} with Komerza
                  </>
                )}
              </button>

              <p className="text-center text-[11px] leading-relaxed text-zinc-600">
                Have a coupon? Enter it in the Komerza payment window after you click pay
                — not on this page.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 border-t border-white/[0.06] pt-4 text-[11px] text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <Icons.Shield size={12} className="text-brand" />
                  Komerza secure checkout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icons.Zap size={12} className="text-brand" />
                  Instant delivery
                </span>
              </div>
            </form>

            {isCartMode ? <CartOrderSummary /> : <SingleOrderSummary product={singleProduct!} />}
          </div>

          {isCartMode && (
            <button
              type="button"
              onClick={() => cart.openCart()}
              className="mt-6 text-sm text-brand hover:underline"
            >
              Edit cart
            </button>
          )}

          <p className="mt-8 text-center text-xs text-zinc-600">
            Need help?{' '}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline"
            >
              Discord support
            </a>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
