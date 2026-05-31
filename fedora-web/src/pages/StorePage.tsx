import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { PRODUCTS } from '../types';
import { DISCORD_URL } from '../lib/config';

export default function StorePage() {
  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="container-main">
          <PageHeader
            eyebrow="Store"
            eyebrowIcon={<Icons.Shop size={14} className="text-brand" />}
            title={
              <>
                Fedora <span className="text-gradient-brand">lifetime products</span>
              </>
            }
            description="Pick Script Hub, External, or the bundle. View each product for details, then purchase when you're ready."
          />

          <div className="grid gap-6 lg:grid-cols-3">
            {PRODUCTS.map((product, i) => (
              <motion.article
                key={product.id}
                id={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`scroll-mt-28 overflow-hidden rounded-[22px] border bg-gradient-to-b from-surface-raised/90 to-surface-card ${
                  product.featured
                    ? 'border-brand/40 shadow-glow-sm'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="relative h-48 overflow-hidden border-b border-white/[0.06]">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.35),transparent_50%)]" />
                  <img
                    src={product.media.banner}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-40"
                    onError={(e) => {
                      e.currentTarget.src = '/fedora-logo-bg.png';
                    }}
                  />
                  <div className="absolute bottom-3 left-3 flex items-baseline gap-2 rounded-xl border border-white/10 bg-black/55 px-3 py-2 backdrop-blur-md">
                    <span className="text-xl font-bold text-white">${product.price.toFixed(2)}</span>
                    <span className="text-sm text-zinc-500 line-through">
                      ${product.compareAt.toFixed(2)}
                    </span>
                  </div>
                  {product.featured && (
                    <span className="absolute right-3 top-3 rounded-full border border-brand/40 bg-brand/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-sky-100">
                      Save $5
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                      {product.tagline}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      In stock
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-zinc-50">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-500">{product.description}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {product.perks.map((perk) => (
                      <li
                        key={perk}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-zinc-400"
                      >
                        <Icons.Check size={10} className="text-brand" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <Link
                      to={`/product/${product.id}`}
                      className="btn-primary w-full justify-center py-3"
                    >
                      View product
                      <Icons.ArrowRight size={16} />
                    </Link>
                    <p className="mt-2 text-center text-[11px] text-zinc-600">
                      Details & checkout on the product page
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="card mt-14 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
            <span className="icon-box-lg shrink-0">
              <Icons.Message size={26} />
            </span>
            <div className="flex-grow">
              <p className="text-sm font-medium text-zinc-200">Need help choosing?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Join Discord — we will point you to Script Hub, External, or the bundle.
              </p>
            </div>
            <a href={DISCORD_URL} className="btn-secondary shrink-0">
              <Icons.Message size={16} />
              Open Discord
            </a>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-600">
            <Link to="/" className="text-brand hover:underline">
              ← Back to home
            </Link>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
