import { motion } from 'framer-motion';
import { Icons } from '../Icons';
import { formatOrderIdShort } from '../../lib/formatOrder';
import type { Product } from '../../types';

export type LicenseKeyRow = {
  key: string;
  productHint: string;
  orderId: string;
};

interface LicenseKeyCardProps {
  row: LicenseKeyRow;
  product?: Product;
  copied: boolean;
  onCopy: () => void;
  index: number;
}

export function LicenseKeyCard({ row, product, copied, onCopy, index }: LicenseKeyCardProps) {
  const featured = product?.featured;
  const banner = product?.media.banner ?? '/fedora-logo-bg.png';
  const title = product?.name ?? row.productHint;
  const tagline = product?.tagline ?? 'Lifetime license';

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      className={`license-card overflow-hidden rounded-[22px] border bg-gradient-to-b from-surface-raised/90 to-surface-card ${
        featured ? 'license-card--featured border-brand/40 shadow-glow-sm' : 'border-white/[0.08]'
      }`}
    >
      <div className="relative h-36 overflow-hidden border-b border-white/[0.06] sm:h-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(56,189,248,0.35),transparent_50%)]" />
        <img
          src={banner}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
          onError={(e) => {
            e.currentTarget.src = '/fedora-logo-bg.png';
          }}
        />
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          Active
        </span>
        <div className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-xl border border-brand/35 bg-black/55 shadow-lg backdrop-blur-md">
          <Icons.License size={22} className="text-brand" />
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
            {tagline}
          </span>
          <span className="text-[11px] text-zinc-600">Order {formatOrderIdShort(row.orderId)}</span>
        </div>

        <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
          {title}
        </h3>

        <div className="license-card__key mt-5">
          <p className="license-card__key-label">Your license key</p>
          <code className="license-card__key-value">{row.key}</code>
        </div>

        <button
          type="button"
          onClick={onCopy}
          className={`btn-primary mt-5 w-full justify-center py-3 ${copied ? 'license-card__copy--done' : ''}`}
        >
          {copied ? (
            <>
              <Icons.Check size={18} />
              Copied to clipboard
            </>
          ) : (
            <>
              <Icons.Copy size={18} />
              Copy license key
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
