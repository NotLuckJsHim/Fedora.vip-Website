import type { Product } from '../../types';
import { ProductImageGallery } from './ProductImageGallery';
import { SupportedGamesGrid } from './SupportedGamesGrid';

export function ProductVisualColumn({ product }: { product: Product }) {
  return (
    <div className="product-visual-stack">
      <ProductImageGallery product={product} />
      {product.showSupportedGames && <SupportedGamesGrid />}
    </div>
  );
}
