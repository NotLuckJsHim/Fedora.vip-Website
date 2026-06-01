import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { DISCORD_URL } from '../lib/config';
import { easeOut } from '../lib/motion';

type ProductTag = 'hub' | 'external' | 'bundle';

const reviews: {
  name: string;
  role: string;
  tag: ProductTag;
  text: string;
  initial: string;
  featured?: boolean;
}[] = [
  {
    name: 'Phantom',
    role: 'Bundle owner',
    tag: 'bundle',
    text: 'Worth every penny. External is smooth and the hub gets updates constantly.',
    initial: 'P',
    featured: true,
  },
  {
    name: 'Slate',
    role: 'Script Hub',
    tag: 'hub',
    text: 'Instant key, clean loader, no drama. Site looks professional too.',
    initial: 'S',
  },
  {
    name: 'Vex',
    role: 'External',
    tag: 'external',
    text: 'Support on Discord is fast. Fedora feels like a real brand, not a random paste.',
    initial: 'V',
  },
  {
    name: 'Aria',
    role: 'Bundle owner',
    tag: 'bundle',
    text: 'Bundle pricing is fair. Saved money vs buying both separately.',
    initial: 'A',
  },
  {
    name: 'Dusk',
    role: 'Script Hub',
    tag: 'hub',
    text: 'Scripts are organized well. Easy to find what I need every patch.',
    initial: 'D',
  },
  {
    name: 'Rune',
    role: 'External',
    tag: 'external',
    text: 'Stable on my setup. Updates are pushed quickly when Roblox patches.',
    initial: 'R',
  },
];

const metrics = [
  { label: 'Average rating', value: '4.9', sub: 'Out of 5 stars' },
  { label: 'Verified buyers', value: '500+', sub: 'Community members' },
  { label: 'Would recommend', value: '98%', sub: 'From recent feedback' },
];

const ratingBreakdown = [
  { stars: 5, pct: 92 },
  { stars: 4, pct: 6 },
  { stars: 3, pct: 2 },
  { stars: 2, pct: 0 },
  { stars: 1, pct: 0 },
];

const tagLabel: Record<ProductTag, string> = {
  hub: 'Script Hub',
  external: 'External',
  bundle: 'Bundle',
};

function StarRow({ count = 5, size = 16 }: { count?: number; size?: number }) {
  return (
    <div className="reviews-stars" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <Icons.Star key={i} size={size} />
      ))}
    </div>
  );
}

function ProductPill({ tag }: { tag: ProductTag }) {
  return <span className={`reviews-pill reviews-pill--${tag}`}>{tagLabel[tag]}</span>;
}

function ReviewCard({
  review,
  index,
  featured = false,
}: {
  review: (typeof reviews)[number];
  index: number;
  featured?: boolean;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12 + index * 0.05, duration: 0.45, ease: easeOut }}
      className={`reviews-card card ${featured ? 'reviews-card--featured' : ''}`}
    >
      <div className="reviews-card__top">
        <span className="reviews-card__quote" aria-hidden>
          “
        </span>
        <ProductPill tag={review.tag} />
      </div>
      <StarRow size={featured ? 14 : 12} />
      <p className="reviews-card__text">{review.text}</p>
      <div className="reviews-card__footer">
        <span className="reviews-card__avatar">{review.initial}</span>
        <div className="min-w-0">
          <p className="reviews-card__name">{review.name}</p>
          <p className="reviews-card__role">{review.role}</p>
        </div>
        <span className="reviews-card__verified">
          <Icons.Shield size={12} />
          Verified
        </span>
      </div>
    </motion.article>
  );
}

export default function ReviewsPage() {
  const featured = reviews.find((r) => r.featured);
  const rest = reviews.filter((r) => !r.featured);

  return (
    <PageShell>
      <section className="reviews-page pt-28 pb-24 sm:pt-36 sm:pb-32">
        <div className="container-main">
          <PageHeader
            eyebrow="Reviews"
            eyebrowIcon={<Icons.Star size={14} className="text-brand" />}
            title={
              <>
                What buyers <span className="text-gradient-brand">are saying</span>
              </>
            }
            description="Real feedback from Script Hub, External, and bundle customers."
            align="center"
            className="mx-auto max-w-2xl text-center"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="reviews-hero mx-auto mt-2 max-w-4xl"
          >
            <div className="reviews-hero__glow" aria-hidden />
            <div className="reviews-hero__inner">
              <div className="reviews-hero__score">
                <div className="reviews-hero__icon">
                  <Icons.Star size={28} className="text-amber-300" />
                </div>
                <p className="reviews-hero__value">4.9</p>
                <StarRow size={18} />
                <p className="reviews-hero__caption">Excellent · community rated</p>
              </div>
              <div className="reviews-hero__breakdown">
                <p className="reviews-hero__breakdown-title">Rating distribution</p>
                <ul className="reviews-breakdown">
                  {ratingBreakdown.map((row) => (
                    <li key={row.stars} className="reviews-breakdown__row">
                      <span className="reviews-breakdown__label">{row.stars}</span>
                      <Icons.Star size={10} className="reviews-breakdown__star" />
                      <div className="reviews-breakdown__track">
                        <motion.div
                          className="reviews-breakdown__fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${row.pct}%` }}
                          transition={{ delay: 0.2 + (5 - row.stars) * 0.06, duration: 0.7, ease: easeOut }}
                        />
                      </div>
                      <span className="reviews-breakdown__pct">{row.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45, ease: easeOut }}
            className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3"
          >
            {metrics.map((m) => (
              <div key={m.label} className="reviews-metric">
                <p className="reviews-metric__value">{m.value}</p>
                <p className="reviews-metric__label">{m.label}</p>
                <p className="reviews-metric__sub">{m.sub}</p>
              </div>
            ))}
          </motion.div>

          {featured && (
            <div className="mx-auto mt-12 max-w-4xl">
              <p className="reviews-section-label">
                <Icons.Star size={14} className="text-brand" />
                Featured review
              </p>
              <ReviewCard review={featured} index={0} featured />
            </div>
          )}

          <div className="mx-auto mt-10 max-w-4xl">
            <p className="reviews-section-label mb-5">
              <Icons.Message size={14} className="text-brand" />
              More from the community
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((r, i) => (
                <ReviewCard key={r.name} review={r} index={i + 1} />
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.45, ease: easeOut }}
            className="reviews-cta mx-auto mt-12 max-w-4xl"
          >
            <div>
              <p className="font-display text-base font-semibold text-zinc-100">Ready to join them?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Lifetime Script Hub, External, or the bundle — instant key delivery after checkout.
              </p>
            </div>
            <Link to="/store" className="btn-primary shrink-0 gap-2">
              Browse store
              <Icons.ArrowRight size={18} />
            </Link>
          </motion.div>

          <p className="mx-auto mt-8 max-w-md text-center text-xs text-zinc-600">
            Reviews reflect community feedback. Share yours after purchase on{' '}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand hover:underline"
            >
              Discord
            </a>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
