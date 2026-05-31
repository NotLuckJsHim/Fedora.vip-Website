import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { PageHeader, PageShell } from '../components/ui/PageShell';

const services = [
  { name: 'Script Hub', status: 'operational', detail: 'All scripts online' },
  { name: 'External', status: 'operational', detail: 'Loader stable — v2.4.1' },
  { name: 'Key delivery', status: 'operational', detail: 'Instant automated delivery' },
  { name: 'Discord support', status: 'operational', detail: 'Avg response under 15 min' },
];

export default function StatusPage() {
  return (
    <PageShell>
      <section className="pt-28 pb-20 sm:pt-36">
        <div className="container-main max-w-2xl">
          <PageHeader
            eyebrow="Status"
            eyebrowIcon={<Icons.Pulse size={14} className="text-brand" />}
            title="System status"
            description="Live overview of Fedora.vip services."
            align="center"
            className="mx-auto"
          />

          <div className="space-y-3">
            {services.map((row, i) => (
              <motion.div
                key={row.name}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="card flex items-center justify-between gap-4 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">{row.name}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{row.detail}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Operational
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
