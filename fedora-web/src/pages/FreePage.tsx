import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageShell } from '../components/ui/PageShell';
import { getProduct, POPULAR_GAMES } from '../types';
import {
  fadeUpItem,
  scaleIn,
  springSoft,
  staggerSlow,
  viewport,
} from '../lib/motion';

const AD_OFFER_URL = 'https://google.com';
const premium = getProduct('premium');

const steps = [
  'Hit the button — opens the task wall',
  'Complete the tasks (takes a few mins)',
  'Your free 24H key lands right after verification',
];

const perks = [
  { icon: Icons.Zap, label: 'Full Premium access' },
  { icon: Icons.Code, label: 'Every script unlocked' },
  { icon: Icons.Clock, label: '24 hours — no card needed' },
  { icon: Icons.Shield, label: '100% free, legit' },
];

const rules = [
  'One free 24H key per person — no alt accounts.',
  'Finish every task fully — half-done = no key.',
  'Key activates instantly once your tasks are verified.',
  'After 24 hours it expires — grab lifetime in the store if you love it.',
];

export default function FreePage() {
  useEffect(() => {
    document.title = 'Free 24H Key — Do Tasks to Get Fedora Premium | Fedora.vip';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'Do some tasks to get a free 24-hour Fedora Premium key for Roblox. Complete quick tasks, unlock every script — no payment, no credit card.',
      );
    }
    return () => {
      document.title = 'Fedora.vip — Premium Roblox Tools';
    };
  }, []);

  return (
    <PageShell>
      <section className="free-page pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="free-page__bg" aria-hidden />

        <div className="container-main relative z-[1]">
          <motion.div
            className="mx-auto max-w-2xl text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="free-page__eyebrow">
              <span className="free-page__eyebrow-dot" aria-hidden />
              <Icons.Gift size={14} />
              Free Roblox key — no payment
            </span>

            <h1 className="free-page__title">
              Do some tasks to get
              <br />
              <span className="text-gradient-spotlight">24 hours</span>{' '}
              <span className="text-gradient-brand">FREE</span>
            </h1>

            <p className="free-page__subtitle">
              Complete a few quick tasks and unlock the full Fedora Premium script hub for{' '}
              <strong className="font-semibold text-zinc-200">24 hours</strong> — same Premium
              everyone pays ${premium.compareAt.toFixed(0)} for, zero dollars from you.
            </p>

            <div className="free-page__stats">
              <span className="free-page__stat">
                <strong>24H</strong> full access
              </span>
              <span className="free-page__stat-divider" aria-hidden />
              <span className="free-page__stat">
                <strong>1</strong> game live
              </span>
              <span className="free-page__stat-divider" aria-hidden />
              <span className="free-page__stat">
                <strong>$0</strong> forever free
              </span>
            </div>
          </motion.div>

          <motion.div
            className="mx-auto mt-10 max-w-xl"
            variants={staggerSlow}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
          >
            <motion.article variants={scaleIn} className="free-feature">
              <div className="free-feature__glow" aria-hidden />
              <div className="free-feature__shine" aria-hidden />

              <div className="free-feature__banner-wrap">
                <img
                  src={premium.media.banner}
                  alt="Fedora Premium"
                  className="free-feature__banner"
                  loading="eager"
                />
                <div className="free-feature__banner-overlay" aria-hidden />
                <span className="free-feature__banner-tag">
                  <Icons.Clock size={13} />
                  24H key reward
                </span>
              </div>

              <div className="free-feature__body">
                <div className="free-feature__head">
                  <span className="free-feature__badge">
                    <span className="free-feature__badge-dot" aria-hidden />
                    Most popular
                  </span>
                  <span className="free-feature__value">
                    <span className="free-feature__value-old">${premium.compareAt.toFixed(2)}</span>
                    <span className="free-feature__value-free">FREE</span>
                  </span>
                </div>

                <h2 className="free-feature__title">Do some tasks → get your 24H key</h2>
                <p className="free-feature__desc">
                  Finish the tasks on our partner wall and your{' '}
                  <span className="text-zinc-200">24-hour Fedora Premium key</span> unlocks
                  automatically. Every script, every game — go crazy while it lasts.
                </p>

                <div className="free-feature__perks">
                  {perks.map(({ icon: Icon, label }) => (
                    <span key={label} className="free-feature__perk">
                      <Icon size={14} />
                      {label}
                    </span>
                  ))}
                </div>

                <div className="free-feature__games">
                  <p className="free-feature__games-label">Works on</p>
                  <div className="free-feature__games-list">
                    {POPULAR_GAMES.map((game) => (
                      <span key={game} className="free-feature__game-chip">
                        {game}
                      </span>
                    ))}
                  </div>
                </div>

                <ol className="free-feature__steps">
                  {steps.map((step, index) => (
                    <motion.li key={step} variants={fadeUpItem} className="free-feature__step">
                      <span className="free-feature__step-num">{index + 1}</span>
                      {step}
                    </motion.li>
                  ))}
                </ol>

                <motion.a
                  href={AD_OFFER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="free-feature__cta"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={springSoft}
                >
                  <Icons.Gift size={20} />
                  Claim my free 24H key
                  <Icons.ArrowRight size={18} />
                </motion.a>

                <p className="free-feature__note">
                  Opens the task wall — finish the tasks and your key is yours.
                </p>
              </div>
            </motion.article>

            <motion.div variants={fadeUpItem} className="free-page__rules card mt-6 p-6">
              <h3 className="free-page__rules-title">
                <Icons.Shield size={18} className="text-brand" />
                Quick rules
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 text-sm text-zinc-500">
                    <Icons.Check size={16} className="mt-0.5 shrink-0 text-brand" />
                    {rule}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              variants={fadeUpItem}
              className="free-page__upsell card mt-6 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left"
            >
              <span className="icon-box-lg shrink-0">
                <Icons.Star size={26} />
              </span>
              <div className="flex-grow">
                <p className="text-sm font-semibold text-zinc-100">
                  Loved it? Keep it forever.
                </p>
                <p className="mt-1 text-sm text-zinc-500">
                  Lifetime Fedora Premium is just ${premium.price.toFixed(2)} — one payment, never
                  expires.
                </p>
              </div>
              <Link to="/store" className="btn-primary shrink-0">
                <Icons.Shop size={16} />
                Get lifetime
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </PageShell>
  );
}
