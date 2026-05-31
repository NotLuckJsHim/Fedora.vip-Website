import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Icons } from './Icons';

const chips = [
  { label: 'Script Hub', price: '$9.99', href: '/product/script-hub', side: 'left' as const },
  { label: 'External', price: '$9.99', href: '/product/external', side: 'right' as const },
  { label: 'Bundle', price: '$14.99', href: '/product/bundle', side: 'bottom' as const, featured: true },
];

const chipPosition = {
  left: 'left-0 top-[38%] -translate-x-2 sm:-translate-x-6',
  right: 'right-0 top-[22%] translate-x-2 sm:translate-x-6',
  bottom: 'bottom-2 left-1/2 -translate-x-1/2 sm:bottom-6',
};

export function HeroShowcase() {
  return (
    <div className="hero-showcase">
      <div className="hero-showcase__ring hero-showcase__ring--outer" />
      <div className="hero-showcase__ring hero-showcase__ring--inner" />

      <motion.div
        className="hero-showcase__glow"
        animate={{ opacity: [0.55, 0.85, 0.55], scale: [0.98, 1.04, 0.98] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="hero-showcase__platform"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />

      <motion.img
        src="/fedora-logo-nobg.png"
        alt="Fedora.vip"
        className="hero-showcase__logo"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.65 }}
        whileHover={{ scale: 1.03, rotate: -1 }}
      />

      {chips.map((chip, i) => (
        <motion.div
          key={chip.label}
          className={`hero-showcase__chip-wrap absolute ${chipPosition[chip.side]}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 + i * 0.1 }}
          whileHover={{ y: -4, scale: 1.03 }}
        >
          <Link
            to={chip.href}
            className={`hero-showcase__chip ${chip.featured ? 'hero-showcase__chip--featured' : ''}`}
          >
            <span className="hero-showcase__chip-label">{chip.label}</span>
            <span className="hero-showcase__chip-price">{chip.price}</span>
            <Icons.ArrowRight size={12} className="text-brand opacity-70" />
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
