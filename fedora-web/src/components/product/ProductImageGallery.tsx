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

interface ProductImageGalleryProps {
  product: Product;
  /** Show thumbnail switcher below the hero row instead of under the main image */
  thumbsPlacement?: 'inline' | 'below';
}

export function ProductImageGallery({
  product,
  thumbsPlacement = 'inline',
}: ProductImageGalleryProps) {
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
  const isBanner = active === 'banner';

  const thumbs = (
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
                : 'product-gallery__thumb-img product-gallery__thumb-img--banner'
            }
            decoding="async"
            onError={() => markBroken(slide.id)}
          />
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className={`product-gallery ${thumbsPlacement === 'below' ? 'product-gallery--hero' : ''}`}>
        <div className="product-gallery__main">
          <span className="store-product-card__status store-product-card__status--updated product-gallery__status">
            <span className="store-product-card__status-dot" aria-hidden />
            Updated
          </span>
          <AnimatePresence mode="wait">
            <motion.img
              key={`${active}-${srcFor(active)}`}
              src={srcFor(active)}
              alt={`${product.name} — ${activeLabel}`}
              className={
                isBanner
                  ? 'product-gallery__img product-gallery__img--banner'
                  : 'product-gallery__img product-gallery__img--preview'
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
        {thumbsPlacement === 'inline' && thumbs}
      </div>
      {thumbsPlacement === 'below' && (
        <div className="product-gallery__thumbs-row">{thumbs}</div>
      )}
    </>
  );
}
