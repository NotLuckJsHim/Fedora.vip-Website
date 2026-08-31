import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Icons } from './Icons';
import { getProduct } from '../types';

const premium = getProduct('premium');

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

      <motion.div
        className="hero-showcase__chip-wrap absolute bottom-2 left-1/2 -translate-x-1/2 sm:bottom-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        whileHover={{ y: -4, scale: 1.03 }}
      >
        <Link to={`/product/${premium.id}`} className="hero-showcase__chip hero-showcase__chip--featured">
          <span className="hero-showcase__chip-label">{premium.name}</span>
          <span className="hero-showcase__chip-price">${premium.price.toFixed(2)}</span>
          <Icons.ArrowRight size={12} className="text-brand opacity-70" />
        </Link>
      </motion.div>
    </div>
  );
}
