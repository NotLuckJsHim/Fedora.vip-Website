import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Product } from '../../types';
import { easeOut } from '../../lib/motion';

type SlideId = 'banner' | 'preview';

const slides: { id: SlideId; ariaLabel: string }[] = [
  { id: 'banner', ariaLabel: 'Product banner' },
  { id: 'preview', ariaLabel: 'Product menu' },
];

const fallbacks: Record<SlideId, string> = {
  banner: '/fedora-logo-bg.png',
  preview: '/fedora-logo-bg.png',
};

export function ProductImageGallery({ product }: { product: Product }) {
  const [active, setActive] = useState<SlideId>('banner');
  const [broken, setBroken] = useState<Record<SlideId, boolean>>({
    banner: false,
    preview: false,
  });

  const srcFor = (id: SlideId) => {
    if (broken[id]) return fallbacks[id];
    return product.media[id];
  };

  const markBroken = (id: SlideId) => {
    setBroken((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const activeLabel = slides.find((s) => s.id === active)?.ariaLabel ?? '';

  return (
    <div className="product-gallery">
      <div className="product-gallery__main">
        <span className="product-stock-badge">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          In stock
        </span>
        <AnimatePresence mode="wait">
          <motion.img
            key={`${active}-${srcFor(active)}`}
            src={srcFor(active)}
            alt={`${product.name} — ${activeLabel}`}
            className={
              active === 'preview'
                ? 'product-gallery__img product-gallery__img--preview'
                : 'product-gallery__img'
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: easeOut }}
            decoding="async"
            onError={() => markBroken(active)}
          />
        </AnimatePresence>
      </div>

      <div className="product-gallery__thumbs" role="tablist" aria-label="Product screenshots">
        {slides.map((slide) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-label={slide.ariaLabel}
            aria-selected={active === slide.id}
            className={`product-gallery__thumb ${active === slide.id ? 'active' : ''}`}
            onClick={() => setActive(slide.id)}
          >
            <img
              src={broken[slide.id] ? fallbacks[slide.id] : product.media[slide.id]}
              alt=""
              aria-hidden
              className={
                slide.id === 'preview'
                  ? 'product-gallery__thumb-img product-gallery__thumb-img--preview'
                  : 'product-gallery__thumb-img'
              }
              decoding="async"
              onError={() => markBroken(slide.id)}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
