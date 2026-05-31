import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { DISCORD_URL } from '../lib/config';

const faqs = [
  {
    q: 'What is included in the Fedora Bundle?',
    a: 'The bundle includes lifetime access to both Script Hub and External in one key. You save $5 compared to buying each product separately.',
  },
  {
    q: 'How do I receive my key after purchase?',
    a: 'Keys are delivered instantly after checkout on Fedora.vip. You will receive your license by email and in your dashboard.',
  },
  {
    q: 'Is this a subscription?',
    a: 'No. All Fedora.vip products are one-time lifetime purchases at the prices listed on the store.',
  },
  {
    q: 'What if Roblox updates?',
    a: 'We push updates for Script Hub and External as needed. Bundle owners get updates for both products.',
  },
  {
    q: 'How do I get support?',
    a: 'Join our Discord server and open a ticket. Average response time is under 15 minutes during peak hours.',
  },
];

export default function FaqPage() {
  const [open, setOpen] = useState(0);

  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36">
        <div className="container-main max-w-3xl">
          <PageHeader
            eyebrow="FAQ"
            eyebrowIcon={<Icons.Message size={14} className="text-brand" />}
            title="Frequently asked questions"
            description="Everything you need to know before buying Fedora.vip."
            align="center"
            className="mx-auto text-center"
          />

          <div className="space-y-3">
            {faqs.map((item, i) => (
              <div
                key={item.q}
                className={`card overflow-hidden ${open === i ? 'border-brand/35' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-semibold text-zinc-100"
                >
                  {item.q}
                  <Icons.ChevronDown
                    size={18}
                    className={`shrink-0 text-brand transition-transform ${
                      open === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open === i && (
                  <p className="border-t border-white/[0.06] px-5 pb-4 pt-3 text-sm leading-relaxed text-zinc-500">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="card mt-10 p-8 text-center">
            <p className="text-sm text-zinc-400">Still have questions?</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <a href={DISCORD_URL} className="btn-primary">
                <Icons.Message size={18} />
                Ask on Discord
              </a>
              <Link to="/store" className="btn-secondary">
                <Icons.Shop size={18} />
                View store
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
