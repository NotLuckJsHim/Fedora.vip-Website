import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { HeroSupportedStrip } from '../components/HeroSupportedStrip';
import { HeroScene } from '../components/HeroScene';
import { StoreProductCard } from '../components/store/StoreProductCard';
import { PageShell } from '../components/ui/PageShell';
import { PRODUCTS, getProduct } from '../types';
import { easeOut } from '../lib/motion';
import { DISCORD_URL } from '../lib/config';
import { supportedGamesLabel } from '../lib/gameImages';

const premium = getProduct('premium');

const features = [
  {
    icon: Icons.Code,
    title: 'Script library',
    text: 'Anime Expeditions supported now — more games added as scripts ship.',
  },
  {
    icon: Icons.Zap,
    title: 'Instant delivery',
    text: 'Keys land in your email and dashboard right after checkout.',
  },
  {
    icon: Icons.Shield,
    title: 'Secure checkout',
    text: 'Lifetime license with secure authentication and account protection.',
  },
  {
    icon: Icons.Message,
    title: 'Priority support',
    text: 'Discord tickets answered in under 15 minutes on average.',
  },
];

const reviews = [
  {
    name: 'Nova',
    text: 'Fedora Premium is insane value. Runs smooth and updates are fast.',
    initial: 'N',
  },
  {
    name: 'Kyro',
    text: 'Clean site, instant key, no hassle. Best $10 I spent on Roblox tools.',
    initial: 'K',
  },
  {
    name: 'Mira',
    text: 'Support answered in minutes on Discord. Premium has everything I need.',
    initial: 'M',
  },
];

const faqs = [
  {
    q: 'What do I get with lifetime access?',
    a: 'One payment unlocks Fedora Premium forever — including every future update.',
  },
  {
    q: 'How fast is delivery?',
    a: 'Keys are delivered instantly after checkout. Check your email or your dashboard.',
  },
  {
    q: 'What games are supported?',
    a: `Fedora Premium currently supports ${supportedGamesLabel()}, with more games on the way.`,
  },
];

const viewport = { once: true, margin: '-50px' };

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
                <span className="text-zinc-400">Premium</span>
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
              Fedora Premium — built for Roblox. Lifetime access, instant checkout, keys in your
              dashboard.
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
                  Browse Products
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

      {/* Store */}
      <section id="products" className="home-section home-section--soft">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.5, ease: easeOut }}
            className="home-head"
          >
            <p className="section-label justify-center">
              <Icons.Shop size={14} className="text-brand" />
              Store
            </p>
            <h2 className="home-head__title">
              Browse <span className="text-gradient-brand">Products</span>
            </h2>
            <p className="home-head__sub">One lifetime license. No subscriptions.</p>
          </motion.div>

          <div className="mx-auto grid max-w-lg gap-5">
            {PRODUCTS.map((product, i) => (
              <StoreProductCard key={product.id} product={product} status="updated" index={i} />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link to="/store" className="btn-secondary text-[13px]">
              <Icons.Shop size={16} />
              View full store
            </Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="home-section">
        <div className="container-main">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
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
              <h2 className="home-head__title mt-2 text-left">{premium.name}</h2>

              <div className="home-featured__price">
                <span className="home-featured__price-now">${premium.price.toFixed(2)}</span>
                <span className="home-featured__price-was">${premium.compareAt.toFixed(2)}</span>
                <span className="home-featured__price-note">one-time · lifetime</span>
              </div>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-500">
                {premium.description}
              </p>

              <ul className="mt-7 space-y-3">
                {premium.perks.map((text) => (
                  <li key={text} className="flex items-center gap-3 text-sm text-zinc-400">
                    <span className="icon-box-sm">
                      <Icons.Check size={16} />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <Link to="/product/premium?checkout=1" className="btn-primary">
                    <Icons.Cart size={18} />
                    Buy now
                  </Link>
                </motion.div>
                <Link to="/product/premium" className="btn-secondary">
                  View details
                  <Icons.ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={viewport}
              transition={{ duration: 0.55, ease: easeOut }}
            >
              <Link to="/product/premium" className="home-featured-media">
                <img
                  src={premium.media.banner}
                  alt={premium.name}
                  onError={(e) => {
                    e.currentTarget.src = '/fedora-logo-nobg.png';
                  }}
                />
                <span className="home-featured-media__scrim" aria-hidden />
                <span className="home-featured-media__tag">
                  <span className="home-featured-media__dot" />
                  {supportedGamesLabel()} supported
                </span>
                <span className="home-featured-media__price">${premium.price.toFixed(2)}</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Fedora */}
      <section className="home-section home-section--soft">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.5, ease: easeOut }}
            className="home-head"
          >
            <p className="section-label justify-center">
              <Icons.Zap size={14} className="text-brand" />
              Why Fedora
            </p>
            <h2 className="home-head__title">Built for serious players</h2>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.07, duration: 0.5, ease: easeOut }}
                className="home-feature"
              >
                <span className="icon-box-md">
                  <Icon size={22} />
                </span>
                <h3 className="home-feature__title">{title}</h3>
                <p className="home-feature__text">{text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="home-section">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.5, ease: easeOut }}
            className="home-head"
          >
            <p className="section-label justify-center">
              <Icons.Star size={14} className="text-brand" />
              Reviews
            </p>
            <h2 className="home-head__title">Trusted by the community</h2>
            <span className="home-rating-chip">
              <span className="home-stars">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Icons.Star key={j} size={14} />
                ))}
              </span>
              <strong>4.9</strong>
              <span>from 300+ buyers</span>
            </span>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r, i) => (
              <motion.article
                key={r.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.08, duration: 0.5, ease: easeOut }}
                className="home-review"
              >
                <span className="home-review__quote" aria-hidden>
                  &rdquo;
                </span>
                <span className="home-stars">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Icons.Star key={j} size={14} />
                  ))}
                </span>
                <p className="home-review__text">{r.text}</p>
                <div className="home-review__foot">
                  <span className="home-review__avatar">{r.initial}</span>
                  <span className="home-review__name">{r.name}</span>
                  <span className="home-review__verified">
                    <Icons.Check size={12} />
                    Verified
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="home-section home-section--soft">
        <div className="container-main max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.5, ease: easeOut }}
            className="home-head"
          >
            <p className="section-label justify-center">
              <Icons.Message size={14} className="text-brand" />
              FAQ
            </p>
            <h2 className="home-head__title">Common questions</h2>
          </motion.div>

          <div className="home-faq-list">
            {faqs.map((item, i) => (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewport}
                transition={{ delay: i * 0.06, duration: 0.45, ease: easeOut }}
                className={`home-faq-item ${openFaq === i ? 'home-faq-item--open' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="home-faq-item__q"
                >
                  {item.q}
                  <Icons.ChevronDown
                    size={18}
                    className={`home-faq-item__chevron ${
                      openFaq === i ? 'home-faq-item__chevron--open' : ''
                    }`}
                  />
                </button>
                {openFaq === i && <p className="home-faq-item__a">{item.a}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-section home-section--last">
        <div className="container-main">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.55, ease: easeOut }}
            className="home-cta"
          >
            <span className="home-cta__glow" aria-hidden />
            <div className="home-cta__inner">
              <span className="icon-box-lg mx-auto">
                <Icons.Message size={28} />
              </span>
              <h2 className="home-cta__title">
                Ready to <span className="text-gradient-brand">upgrade your stack</span>?
              </h2>
              <p className="home-cta__sub">
                Fedora Premium — lifetime access for ${premium.price.toFixed(2)}.
              </p>
              <div className="home-cta__actions">
                <Link to="/product/premium?checkout=1" className="btn-primary">
                  <Icons.Cart size={18} />
                  Get Premium
                </Link>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Icons.Message size={18} />
                  Discord support
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </PageShell>
  );
}
