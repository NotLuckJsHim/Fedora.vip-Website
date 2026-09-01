import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { DISCORD_URL } from '../lib/config';
import { supportedGamesLabel } from '../lib/gameImages';
import { easeOut } from '../lib/motion';

type FaqCategory = 'all' | 'buying' | 'delivery' | 'products' | 'support';

const categories: { id: FaqCategory; label: string; icon: typeof Icons.Shop }[] = [
  { id: 'all', label: 'All', icon: Icons.Pulse },
  { id: 'buying', label: 'Buying', icon: Icons.Shop },
  { id: 'delivery', label: 'Delivery', icon: Icons.Zap },
  { id: 'products', label: 'Products', icon: Icons.Code },
  { id: 'support', label: 'Support', icon: Icons.Message },
];

const highlights = [
  {
    icon: Icons.Shield,
    title: 'Lifetime access',
    text: 'One payment — no subscriptions or hidden renewals.',
  },
  {
    icon: Icons.Zap,
    title: 'Instant delivery',
    text: 'Keys land in your email and dashboard right after checkout.',
  },
  {
    icon: Icons.Message,
    title: 'Fast support',
    text: 'Discord tickets answered in under 15 minutes on average.',
  },
];

const metrics = [
  { label: 'Product', value: '1', sub: 'Fedora Premium' },
  { label: 'Delivery', value: 'Instant', sub: 'Automated after purchase' },
  { label: 'Support', value: '<15m', sub: 'Discord response time' },
];

const faqs: {
  q: string;
  a: string;
  category: Exclude<FaqCategory, 'all'>;
}[] = [
  {
    category: 'buying',
    q: 'What is Fedora Premium?',
    a: 'Fedora Premium is our all-in-one lifetime license — script library, fast execution, and regular updates for popular Roblox games.',
  },
  {
    category: 'buying',
    q: 'Is this a subscription?',
    a: 'No. Fedora Premium is a one-time lifetime purchase at the price listed on the store. Pay once, keep access.',
  },
  {
    category: 'delivery',
    q: 'How do I receive my key after purchase?',
    a: 'Keys are delivered instantly after checkout on Fedora.vip. You will receive your license by email and in your dashboard.',
  },
  {
    category: 'delivery',
    q: 'Where do I find my key if I already bought?',
    a: 'Sign in to your dashboard on fedora.vip or check the email used at checkout. Keys are tied to your purchase receipt.',
  },
  {
    category: 'products',
    q: 'What if Roblox updates?',
    a: 'We push updates for Fedora Premium as needed. Your lifetime license includes all future updates.',
  },
  {
    category: 'products',
    q: 'Which games are supported?',
    a: `Fedora Premium currently supports ${supportedGamesLabel()}. Check the product page for the full supported games list.`,
  },
  {
    category: 'support',
    q: 'How do I get support?',
    a: 'Join our Discord server and open a ticket. Average response time is under 15 minutes during peak hours.',
  },
];

export default function FaqPage() {
  const [category, setCategory] = useState<FaqCategory>('all');
  const [open, setOpen] = useState(0);

  const filtered = useMemo(
    () => (category === 'all' ? faqs : faqs.filter((f) => f.category === category)),
    [category],
  );

  const handleCategoryChange = (id: FaqCategory) => {
    setCategory(id);
    setOpen(0);
  };

  return (
    <PageShell>
      <section className="faq-page pt-28 pb-24 sm:pt-36 sm:pb-32">
        <div className="container-main">
          <PageHeader
            eyebrow="FAQ"
            eyebrowIcon={<Icons.Message size={14} className="text-brand" />}
            title={
              <>
                Answers before you <span className="text-gradient-brand">buy</span>
              </>
            }
            description="Everything you need to know about Fedora Premium."
            align="center"
            className="mx-auto max-w-2xl text-center"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="faq-hero mx-auto mt-2 max-w-4xl"
          >
            <div className="faq-hero__glow" aria-hidden />
            <div className="faq-hero__grid">
              {highlights.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.06, duration: 0.4, ease: easeOut }}
                    className="faq-highlight"
                  >
                    <div className="faq-highlight__icon">
                      <Icon size={20} />
                    </div>
                    <p className="faq-highlight__title">{item.title}</p>
                    <p className="faq-highlight__text">{item.text}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.45, ease: easeOut }}
            className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-3"
          >
            {metrics.map((m) => (
              <div key={m.label} className="faq-metric">
                <p className="faq-metric__value">{m.value}</p>
                <p className="faq-metric__label">{m.label}</p>
                <p className="faq-metric__sub">{m.sub}</p>
              </div>
            ))}
          </motion.div>

          <div className="mx-auto mt-12 max-w-3xl">
            <p className="faq-section-label">
              <Icons.Message size={14} className="text-brand" />
              Browse by topic
            </p>
            <div className="faq-filters" role="tablist" aria-label="FAQ categories">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`faq-filter ${active ? 'faq-filter--active' : ''}`}
                  >
                    <Icon size={14} />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <p className="faq-section-label mt-10 mb-4">
              <Icons.Shield size={14} className="text-brand" />
              {category === 'all' ? 'All questions' : `${categories.find((c) => c.id === category)?.label} questions`}
              <span className="faq-count">{filtered.length}</span>
            </p>

            <div className="faq-list">
              {filtered.map((item, i) => {
                const isOpen = open === i;
                return (
                  <motion.div
                    key={item.q}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.35, ease: easeOut }}
                    className={`faq-item card ${isOpen ? 'faq-item--open' : ''}`}
                  >
                    <button
                      type="button"
                      id={`faq-trigger-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="faq-item__trigger"
                    >
                      <span className="faq-item__q">{item.q}</span>
                      <span className={`faq-item__chevron ${isOpen ? 'faq-item__chevron--open' : ''}`}>
                        <Icons.ChevronDown size={18} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${i}`}
                          role="region"
                          aria-labelledby={`faq-trigger-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: easeOut }}
                          className="faq-item__panel-wrap"
                        >
                          <p className="faq-item__a">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45, ease: easeOut }}
            className="faq-cta mx-auto mt-12 max-w-3xl"
          >
            <div>
              <p className="font-display text-base font-semibold text-zinc-100">Still have questions?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Our team is on Discord daily — tickets, upgrades, and setup help.
              </p>
            </div>
            <div className="faq-cta__actions">
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary shrink-0 gap-2"
              >
                <Icons.Message size={18} />
                Ask on Discord
              </a>
              <Link to="/store" className="btn-secondary shrink-0 gap-2">
                <Icons.Shop size={18} />
                View store
              </Link>
            </div>
          </motion.div>

          <p className="mx-auto mt-8 max-w-md text-center text-xs text-zinc-600">
            Need order help? Check your{' '}
            <Link to="/dashboard" className="text-brand hover:underline">
              dashboard
            </Link>{' '}
            or read our{' '}
            <Link to="/status" className="text-brand hover:underline">
              status page
            </Link>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
