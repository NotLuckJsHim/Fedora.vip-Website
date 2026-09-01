import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../Icons';
import type { Product } from '../../types';

export type ProductStatus = 'updated' | 'not-updated' | 'out-of-stock';

const statusLabel: Record<ProductStatus, string> = {
  updated: 'Updated',
  'not-updated': 'Not Updated',
  'out-of-stock': 'Out of Stock',
};

interface StoreProductCardProps {
  product: Product;
  status?: ProductStatus;
  layout?: 'grid' | 'list';
  index?: number;
}

export function StoreProductCard({
  product,
  status = 'updated',
  layout = 'grid',
  index = 0,
}: StoreProductCardProps) {
  const inStock = status !== 'out-of-stock';

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className={`store-product-card store-product-card--${layout} ${
        inStock ? 'store-product-card--in-stock' : 'store-product-card--out-of-stock'
      }`}
    >
      <Link to={`/product/${product.id}`} className="store-product-card__link">
        <div className="store-product-card__media">
          <img
            src={product.media.banner}
            alt={product.name}
            loading="lazy"
            className="store-product-card__img"
            onError={(e) => {
              e.currentTarget.src = '/fedora-logo-nobg.png';
            }}
          />

          <div className={`store-product-card__status store-product-card__status--${status}`} role="status">
            <span className="store-product-card__status-dot" aria-hidden />
            {statusLabel[status]}
          </div>

          <div className="store-product-card__blur" aria-hidden />

          <div className="store-product-card__shade" aria-hidden />

          <div className="store-product-card__panel">
            <div className="store-product-card__info">
              <h3 className="store-product-card__name">{product.name}</h3>
              <p className="store-product-card__from">from</p>
              <p className="store-product-card__price">${product.price.toFixed(2)}</p>
            </div>

            <span className="store-product-card__buy">
              <Icons.Cart size={15} />
              {inStock ? 'Buy Now' : 'Sold Out'}
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
