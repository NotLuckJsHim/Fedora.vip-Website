import { Navigate, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { resolveProductId } from '../types';

/** Legacy checkout URLs → product page with checkout overlay. */
export default function CheckoutPage() {
  const { productId } = useParams<{ productId?: string }>();
  const { lines } = useCart();
  const resolvedId = resolveProductId(productId);

  if (resolvedId) {
    return <Navigate to={`/product/${resolvedId}?checkout=1`} replace />;
  }

  if (lines.length > 0) {
    return <Navigate to="/product/premium?checkout=cart" replace />;
  }

  return <Navigate to="/store" replace />;
}
