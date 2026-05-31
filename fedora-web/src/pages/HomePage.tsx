import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { HeroSupportedStrip } from '../components/HeroSupportedStrip';
import { HeroScene } from '../components/HeroScene';
import { PageShell } from '../components/ui/PageShell';
import { PRODUCTS, getProduct } from '../types';
import { easeOut } from '../lib/motion';
import { DISCORD_URL } from '../lib/config';

const bundle = getProduct('bundle');

const features = [
  {
    icon: Icons.Code,
    title: 'Script Hub',
    text: 'Curated scripts, fast execution, and frequent meta updates.',
  },
  {
    icon: Icons.Monitor,
    title: 'External',
    text: 'Stable external build with low latency and clean loader flow.',
  },
  {
    icon: Icons.Layers,
    title: 'Bundle savings',
    text: 'Get both products for $14.99 — save $5 vs buying separately.',
  },
  {
    icon: Icons.Shield,
    title: 'Secure checkout',
    text: 'Instant delivery after purchase. Keys sent to your email.',
  },
];

const reviews = [
  {
    name: 'Nova',
    text: 'Fedora bundle is insane value. External runs smooth and hub updates are fast.',
    initial: 'N',
  },
  {
    name: 'Kyro',
    text: 'Clean site, instant key, no hassle. Best $15 I spent on Roblox tools.',
    initial: 'K',
  },
  {
    name: 'Mira',
    text: 'Support answered in minutes on Discord. Script hub has everything I need.',
    initial: 'M',
  },
];

const faqs = [
  {
    q: 'What do I get with lifetime access?',
    a: 'One payment unlocks the product forever — including future updates for that tier.',
  },
  {
    q: 'How fast is delivery?',
    a: 'Keys are delivered instantly after checkout. Check your email or Discord.',
  },
  {
    q: 'Can I upgrade to the bundle later?',
    a: 'Open a ticket on Discord with your order ID and we will help you upgrade.',
  },
];

const viewport = { once: true, margin: '-40px' };

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <PageShell>
      <section className="relative min-h-[92vh] overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <HeroScene />
        <div className="container-main relative z-[1]">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: easeOut }}
            >
              <span className="badge-hero">
                <span className="badge-dot" />
                <span className="text-gradient-brand font-semibold">Fedora.vip</span>
                <span className="text-zinc-400">Script Hub · External · Bundle</span>
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.55, ease: easeOut }}
              className="font-display mt-8 text-[2.75rem] font-bold leading-[1.08] tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.25rem]"
            >
              Dominate every server.
              <br />
              <span className="text-gradient-spotlight">Outplay everyone.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.5, ease: easeOut }}
              className="mx-auto mt-6 max-w-lg text-[16px] leading-relaxed text-zinc-400"
            >
              Script Hub and External — built for Roblox. Lifetime access, instant checkout, keys
              in your dashboard.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5, ease: easeOut }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <Link to="/store" className="btn-primary">
                  <Icons.Shop size={18} />
                  Browse store
                  <Icons.ArrowRight size={16} />
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Icons.Message size={18} />
                  Join Discord
                </a>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.6, ease: easeOut }}
          className="relative z-[1] mt-14 w-full sm:mt-16"
        >
          <HeroSupportedStrip />
        </motion.div>
      </section>

      <section id="products" className="section-soft py-20 sm:py-24">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.5, ease: easeOut }}
            className="mb-12 text-center"
          >
            <p className="section-label justify-center">
              <Icons.Shop size={14} className="text-brand" />
              Store
            </p>
            <h2 className="section-title mt-2">Choose your Fedora tier</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-500">
              Lifetime licenses. No subscriptions. Bundle saves you $5.
            </p>
          </motion.div>

          <div className="grid gap-5 lg:grid-cols-3">
            {PRODUCTS.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.08, duration: 0.45, ease: easeOut }}
              >
                <Link
                  to={`/product/${product.id}`}
                  className={`card card-interactive group block h-full overflow-hidden ${
                    product.featured ? 'ring-1 ring-brand/40 shadow-glow-sm' : ''
                  }`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-sky-950/80 via-surface-card to-surface">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.25),transparent_55%)]" />
                    <img
                      src="/fedora-logo-nobg.png"
                      alt=""
                      className="absolute bottom-4 right-4 h-20 w-auto opacity-40 transition group-hover:opacity-70"
                    />
                    {product.featured && (
                      <span className="absolute left-3 top-3 rounded-md border border-brand/40 bg-brand/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-sky-100">
                        Best value
                      </span>
                    )}
                    <div className="absolute bottom-3 left-3 rounded-xl border border-white/10 bg-black/50 px-3 py-2 backdrop-blur-md">
                      <p className="text-lg font-bold text-white">${product.price.toFixed(2)}</p>
                      {product.compareAt && (
                        <p className="text-[10px] text-zinc-500 line-through">
                          ${product.compareAt.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand">
                      {product.tagline}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-zinc-100 group-hover:text-brand">
                      {product.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{product.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {product.perks.map((perk) => (
                        <li
                          key={perk}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[10px] font-medium text-zinc-400"
                        >
                          {perk}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-main">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={viewport}
              transition={{ duration: 0.55, ease: easeOut }}
            >
              <p className="section-label">
                <Icons.Star size={14} className="text-brand" />
                Featured
              </p>
              <h2 className="section-title mt-2">{bundle.name}</h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-500">
                {bundle.description} Everything in one lifetime key.
              </p>
              <ul className="mt-8 space-y-3">
                {bundle.perks.map((text) => (
                  <li key={text} className="flex items-center gap-3 text-sm text-zinc-400">
                    <span className="icon-box-sm">
                      <Icons.Check size={16} />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
              <Link to={`/product/${bundle.id}`} className="btn-primary mt-8 inline-flex">
                <Icons.Layers size={18} />
                View bundle — ${bundle.price.toFixed(2)}
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={viewport}
              className="card overflow-hidden p-2"
            >
              <img
                src="/fedora-logo-bg.png"
                alt={bundle.name}
                className="w-full rounded-xl object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section-soft py-20 sm:py-24">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            className="mb-12 text-center"
          >
            <p className="section-label justify-center">
              <Icons.Zap size={14} className="text-brand" />
              Why Fedora
            </p>
            <h2 className="section-title mt-2">Built for serious players</h2>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="card p-6"
              >
                <span className="icon-box-md">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-base font-bold text-zinc-100">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            className="mb-12 text-center"
          >
            <p className="section-label justify-center">
              <Icons.Star size={14} className="text-brand" />
              Reviews
            </p>
            <h2 className="section-title mt-2">Trusted by the community</h2>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r, i) => (
              <motion.article
                key={r.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.07 }}
                className="card p-6"
              >
                <div className="flex gap-0.5 text-brand">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Icons.Star key={j} size={14} />
                  ))}
                </div>
                <p className="mt-4 flex-grow text-sm leading-relaxed text-zinc-400">{r.text}</p>
                <div className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/20 text-sm font-bold text-brand">
                    {r.initial}
                  </span>
                  <span className="text-sm font-medium text-zinc-200">{r.name}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-soft py-20 sm:py-24">
        <div className="container-main max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            className="mb-10 text-center"
          >
            <p className="section-label justify-center">
              <Icons.Message size={14} className="text-brand" />
              FAQ
            </p>
            <h2 className="section-title mt-2">Common questions</h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((item, i) => (
              <div
                key={item.q}
                className={`card overflow-hidden transition-colors ${
                  openFaq === i ? 'border-brand/35' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-zinc-100"
                >
                  {item.q}
                  <Icons.ChevronDown
                    size={18}
                    className={`shrink-0 text-brand transition-transform ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <p className="border-t border-white/[0.06] px-5 pb-4 pt-0 text-sm leading-relaxed text-zinc-500">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-20">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            className="card p-10 text-center sm:p-12"
          >
            <span className="icon-box-lg mx-auto">
              <Icons.Message size={28} />
            </span>
            <h2 className="mt-6 font-display text-2xl font-bold text-zinc-50 sm:text-3xl">
              Ready to <span className="text-gradient-brand">upgrade your stack</span>?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-zinc-500">
              Pick Script Hub, External, or the bundle. Lifetime access starts at $9.99.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/store" className="btn-primary">
                <Icons.Shop size={18} />
                Open store
              </Link>
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                <Icons.Message size={18} />
                Discord support
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </PageShell>
  );
}
