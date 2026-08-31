import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { easeOut } from '../lib/motion';
import { DISCORD_URL } from '../lib/config';

interface Method {
  icon: keyof typeof Icons;
  title: string;
  reward: string;
  description: string;
  steps: string[];
  action: { label: string; href?: string; to?: string };
}

const methods: Method[] = [
  {
    icon: 'Gift',
    title: 'Discord giveaways',
    reward: 'Lifetime key',
    description:
      'We run giveaways in our Discord server every week. Every member can enter, and winners get a full Fedora Premium lifetime key.',
    steps: [
      'Join the Fedora Discord server',
      'Grab the giveaway role in #roles',
      'React to the giveaway post in #giveaways',
    ],
    action: { label: 'Join Discord', href: DISCORD_URL },
  },
  {
    icon: 'User',
    title: 'Invite your friends',
    reward: '1 key per 5 invites',
    description:
      'Share your personal invite link. Every friend who joins and stays active counts toward your next free key.',
    steps: [
      'Create an account and open your dashboard',
      'Copy your invite link',
      'Claim your key once 5 friends have joined',
    ],
    action: { label: 'Get your invite link', to: '/dashboard' },
  },
  {
    icon: 'Star',
    title: 'Post a review',
    reward: '25% off coupon',
    description:
      'Already using Fedora Premium? Post an honest review in Discord and we will send you a coupon for your next purchase.',
    steps: [
      'Post your review in #reviews',
      'Open a ticket with a link to it',
      'Receive your coupon code within 24 hours',
    ],
    action: { label: 'Read reviews', to: '/reviews' },
  },
  {
    icon: 'Video',
    title: 'Make content',
    reward: 'Free key + partner role',
    description:
      'Make a video or post showing Fedora Premium in action. Creators who bring in real traffic get keys on us.',
    steps: [
      'Publish a video, thread, or post featuring Fedora',
      'Open a ticket with the link and your stats',
      'Get a free key and the partner role',
    ],
    action: { label: 'Apply in Discord', href: DISCORD_URL },
  },
];

const rules = [
  'One free key per person. Alt accounts are disqualified.',
  'Invites must be real, active users — bots and self-invites do not count.',
  'Rewards are handed out manually, so allow up to 24 hours.',
  'We can revoke a free key if it was obtained by cheating the system.',
];

export default function FreePage() {
  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36 sm:pb-28">
        <div className="container-main">
          <PageHeader
            eyebrow="Free keys"
            eyebrowIcon={<Icons.Gift size={14} className="text-brand" />}
            title={
              <>
                Get Fedora Premium <span className="text-gradient-brand">for free</span>
              </>
            }
            description="No money? No problem. Here is every legit way to earn a Fedora Premium key without paying for it."
          />

          <div className="grid gap-4 md:grid-cols-2">
            {methods.map((method, i) => {
              const Icon = Icons[method.icon];
              return (
                <motion.article
                  key={method.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ delay: i * 0.07, duration: 0.4, ease: easeOut }}
                  className="card flex flex-col gap-4 p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="icon-box-md">
                      <Icon size={20} />
                    </span>
                    <span className="badge px-3 py-1 text-[11px] font-semibold text-brand">
                      {method.reward}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-zinc-50">{method.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                      {method.description}
                    </p>
                  </div>

                  <ol className="flex flex-col gap-2">
                    {method.steps.map((step, index) => (
                      <li key={step} className="flex items-start gap-2.5 text-sm text-zinc-400">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/10 text-[11px] font-bold text-brand">
                          {index + 1}
                        </span>
                        {step}
                      </li>
                    ))}
                  </ol>

                  <div className="mt-auto pt-1">
                    {method.action.href ? (
                      <a
                        href={method.action.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary w-full justify-center py-2 text-[13px]"
                      >
                        <Icons.ArrowRight size={16} />
                        {method.action.label}
                      </a>
                    ) : (
                      <Link
                        to={method.action.to ?? '/'}
                        className="btn-secondary w-full justify-center py-2 text-[13px]"
                      >
                        <Icons.ArrowRight size={16} />
                        {method.action.label}
                      </Link>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="card mt-6 p-6">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-zinc-100">
              <Icons.Shield size={18} className="text-brand" />
              Fair play rules
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-sm text-zinc-500">
                  <Icons.Check size={16} className="mt-0.5 shrink-0 text-brand" />
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="card mt-6 flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
            <span className="icon-box-lg shrink-0">
              <Icons.Message size={26} />
            </span>
            <div className="flex-grow">
              <p className="text-sm font-medium text-zinc-200">Cannot wait for a giveaway?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Fedora Premium is a one-time payment with lifetime access and instant delivery.
              </p>
            </div>
            <Link to="/store" className="btn-primary shrink-0">
              <Icons.Shop size={16} />
              View store
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
