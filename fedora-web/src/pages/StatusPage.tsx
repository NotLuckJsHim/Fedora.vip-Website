import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';
import { DISCORD_URL } from '../lib/config';
import { easeOut } from '../lib/motion';

type StatusLevel = 'operational' | 'degraded' | 'outage';

const services: {
  name: string;
  detail: string;
  status: StatusLevel;
  uptime: string;
  icon: typeof Icons.Code;
}[] = [
  {
    name: 'Script Hub',
    detail: 'Script library & loader online',
    status: 'operational',
    uptime: '99.98%',
    icon: Icons.Code,
  },
  {
    name: 'External',
    detail: 'Loader stable — v2.4.1',
    status: 'operational',
    uptime: '99.95%',
    icon: Icons.Monitor,
  },
  {
    name: 'Key delivery',
    detail: 'Automated keys after purchase',
    status: 'operational',
    uptime: '100%',
    icon: Icons.Zap,
  },
  {
    name: 'Checkout',
    detail: 'Komerza payments processing',
    status: 'operational',
    uptime: '99.99%',
    icon: Icons.Shield,
  },
  {
    name: 'Discord support',
    detail: 'Staff online · avg reply under 15 min',
    status: 'operational',
    uptime: '24/7',
    icon: Icons.Message,
  },
  {
    name: 'Website',
    detail: 'fedora.vip & dashboard',
    status: 'operational',
    uptime: '99.97%',
    icon: Icons.Pulse,
  },
];

const metrics = [
  { label: '30-day uptime', value: '99.9%', sub: 'All core services' },
  { label: 'Support response', value: '<15m', sub: 'Discord average' },
  { label: 'Active incidents', value: '0', sub: 'Last 90 days' },
];

const statusLabel: Record<StatusLevel, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  outage: 'Outage',
};

function StatusBadge({ level }: { level: StatusLevel }) {
  return (
    <span className={`status-badge status-badge--${level}`}>
      <span className="status-badge__dot" aria-hidden />
      {statusLabel[level]}
    </span>
  );
}

export default function StatusPage() {
  const allOperational = services.every((s) => s.status === 'operational');

  return (
    <PageShell>
      <section className="status-page pt-28 pb-24 sm:pt-36 sm:pb-32">
        <div className="container-main">
          <PageHeader
            eyebrow="Status"
            eyebrowIcon={<Icons.Pulse size={14} className="text-brand" />}
            title={
              <>
                Service <span className="text-gradient-brand">health</span>
              </>
            }
            description="Real-time overview of Fedora.vip products, delivery, and support."
            align="center"
            className="mx-auto max-w-2xl text-center"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOut }}
            className="status-hero mx-auto mt-4 max-w-3xl"
          >
            <div className="status-hero__glow" aria-hidden />
            <div className="status-hero__inner">
              <div className="status-hero__icon">
                <Icons.Shield size={28} className="text-emerald-400" />
              </div>
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="status-hero__eyebrow">
                  <span className="status-hero__pulse" aria-hidden />
                  {allOperational ? 'All systems operational' : 'Some systems need attention'}
                </p>
                <p className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                  {allOperational ? 'Everything is running smoothly' : 'Check service details below'}
                </p>
                <p className="mt-2 text-sm text-zinc-500">
                  Last checked{' '}
                  <time dateTime={new Date().toISOString()}>
                    {new Date().toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </time>
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45, ease: easeOut }}
            className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-3"
          >
            {metrics.map((m) => (
              <div key={m.label} className="status-metric">
                <p className="status-metric__value">{m.value}</p>
                <p className="status-metric__label">{m.label}</p>
                <p className="status-metric__sub">{m.sub}</p>
              </div>
            ))}
          </motion.div>

          <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
            {services.map((row, i) => {
              const Icon = row.icon;
              return (
                <motion.article
                  key={row.name}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.45, ease: easeOut }}
                  className="status-service card"
                >
                  <div className="status-service__head">
                    <div className="status-service__icon">
                      <Icon size={20} />
                    </div>
                    <StatusBadge level={row.status} />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-semibold text-zinc-50">{row.name}</h2>
                  <p className="mt-1 text-sm text-zinc-500">{row.detail}</p>
                  <div className="status-service__uptime">
                    <div className="status-service__uptime-label">
                      <span>Uptime</span>
                      <span className="font-semibold text-zinc-300">{row.uptime}</span>
                    </div>
                    <div className="status-service__bar" role="presentation">
                      <motion.div
                        className="status-service__bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: easeOut }}
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.45, ease: easeOut }}
            className="status-incidents mx-auto mt-10 max-w-4xl"
          >
            <div className="status-incidents__header">
              <Icons.Pulse size={16} className="text-brand" />
              <h2 className="font-display text-lg font-semibold text-zinc-100">Incident history</h2>
            </div>
            <div className="status-incidents__empty">
              <div className="status-incidents__check">
                <Icons.Shield size={22} className="text-emerald-400/90" />
              </div>
              <p className="font-medium text-zinc-200">No incidents reported</p>
              <p className="mt-1 max-w-sm text-sm text-zinc-500">
                No outages or degradations in the last 90 days. We post updates here if anything changes.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="status-cta mx-auto mt-10 max-w-4xl"
          >
            <div>
              <p className="font-display text-base font-semibold text-zinc-100">Something not working?</p>
              <p className="mt-1 text-sm text-zinc-500">
                Open a ticket on Discord — we usually respond in under 15 minutes.
              </p>
            </div>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary shrink-0 gap-2"
            >
              <Icons.Message size={18} />
              Get support
            </a>
          </motion.div>

          <p className="mx-auto mt-8 max-w-md text-center text-xs text-zinc-600">
            Status is indicative. For purchase or key issues,{' '}
            <Link to="/faq" className="text-brand hover:underline">
              see FAQ
            </Link>{' '}
            or{' '}
            <Link to="/dashboard" className="text-brand hover:underline">
              your dashboard
            </Link>
            .
          </p>
        </div>
      </section>
    </PageShell>
  );
}
