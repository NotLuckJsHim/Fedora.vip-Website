import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';

const reviews = [
  {
    name: 'Phantom',
    role: 'Bundle owner',
    text: 'Worth every penny. External is smooth and the hub gets updates constantly.',
    initial: 'P',
  },
  {
    name: 'Slate',
    role: 'Script Hub',
    text: 'Instant key, clean loader, no drama. Site looks professional too.',
    initial: 'S',
  },
  {
    name: 'Vex',
    role: 'External',
    text: 'Support on Discord is fast. Fedora feels like a real brand, not a random paste.',
    initial: 'V',
  },
  {
    name: 'Aria',
    role: 'Bundle owner',
    text: 'Bundle pricing is fair. Saved money vs buying both separately.',
    initial: 'A',
  },
  {
    name: 'Dusk',
    role: 'Script Hub',
    text: 'Scripts are organized well. Easy to find what I need every patch.',
    initial: 'D',
  },
  {
    name: 'Rune',
    role: 'External',
    text: 'Stable on my setup. Updates are pushed quickly when Roblox patches.',
    initial: 'R',
  },
];

export default function ReviewsPage() {
  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36">
        <div className="container-main">
          <PageHeader
            eyebrow="Reviews"
            eyebrowIcon={<Icons.Star size={14} className="text-brand" />}
            title={
              <>
                What buyers <span className="text-gradient-brand">are saying</span>
              </>
            }
            description="Community feedback on Fedora Script Hub, External, and the bundle."
            align="center"
            className="mx-auto text-center"
          />

          <div className="mx-auto mb-12 flex max-w-sm flex-col items-center gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 text-center">
            <span className="font-display text-5xl font-bold text-zinc-50">4.9</span>
            <div className="flex gap-0.5 text-brand">
              {Array.from({ length: 5 }).map((_, i) => (
                <Icons.Star key={i} size={16} />
              ))}
            </div>
            <p className="text-xs text-zinc-500">Based on community reviews</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <motion.article
                key={r.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card p-6"
              >
                <div className="flex gap-0.5 text-brand">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Icons.Star key={j} size={12} />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">{r.text}</p>
                <div className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white">
                    {r.initial}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{r.name}</p>
                    <p className="text-xs text-zinc-500">{r.role}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
