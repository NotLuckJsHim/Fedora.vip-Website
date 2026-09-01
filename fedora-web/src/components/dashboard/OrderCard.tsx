import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../Icons';
import { formatOrderDate, formatOrderId } from '../../lib/formatOrder';
import { formatOrderStatus, orderStatusTone } from '../../lib/orderStatus';
import { matchLicenseProduct } from '../../lib/licenseProduct';
import { formatMoney } from '../../lib/formatMoney';
import type { DashboardOrder, DashboardOrderItem } from '../../types/auth';

interface OrderCardProps {
  order: DashboardOrder;
  index: number;
}

function itemAmount(item: DashboardOrderItem, currency: string) {
  if (item.lineTotal != null && item.lineTotal > 0) {
    return formatMoney(item.lineTotal, currency);
  }
  if (item.unitPrice != null && item.unitPrice > 0) {
    return formatMoney(item.unitPrice * item.quantity, currency);
  }
  return '—';
}

function OrderStatusBadge({ status }: { status: string }) {
  const tone = orderStatusTone(status);
  return (
    <span className={`order-card__badge order-card__badge--${tone}`}>
      {tone === 'ok' && <span className="order-card__badge-dot" aria-hidden />}
      {formatOrderStatus(status)}
    </span>
  );
}

function OrderKeyBlock({ licenseKey }: { licenseKey: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(licenseKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="order-card__key">
      <code className="order-card__key-value">{licenseKey}</code>
      <button
        type="button"
        onClick={() => void copy()}
        className={`btn-secondary order-card__key-btn ${copied ? 'order-card__key-btn--done' : ''}`}
      >
        {copied ? (
          <>
            <Icons.Check size={16} />
            Copied
          </>
        ) : (
          <>
            <Icons.Copy size={16} />
            Copy key
          </>
        )}
      </button>
    </div>
  );
}

export function OrderCard({ order, index }: OrderCardProps) {
  const [idCopied, setIdCopied] = useState(false);
  const primaryItem = order.items[0];
  const product = primaryItem ? matchLicenseProduct(primaryItem.name) : undefined;
  const featured = product?.featured;
  const banner = product?.media.banner ?? '/fedora-logo-bg.png';
  const title =
    order.items.length === 1
      ? (product?.name ?? primaryItem?.name ?? 'Fedora order')
      : `${order.items.length} products`;

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(formatOrderId(order.id));
      setIdCopied(true);
      setTimeout(() => setIdCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className={`order-card ${featured ? 'order-card--featured' : ''}`}
    >
      <div className="order-card__media">
        <img
          src={banner}
          alt=""
          className="order-card__img"
          onError={(e) => {
            e.currentTarget.src = '/fedora-logo-bg.png';
          }}
        />
        <div className="order-card__media-shade" aria-hidden />
        <div className="order-card__media-top">
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="order-card__media-bottom">
          <span className="order-card__media-total">{formatMoney(order.total, order.currency)}</span>
        </div>
      </div>

      <div className="order-card__body">
        <header className="order-card__head">
          <div className="order-card__head-text">
            {product?.tagline && <span className="order-card__tag">{product.tagline}</span>}
            <h3 className="order-card__title">{title}</h3>
            <time className="order-card__date">{formatOrderDate(order.createdAt)}</time>
          </div>
          <div className="order-card__head-icon" aria-hidden>
            <Icons.Package size={22} className="text-brand" />
          </div>
        </header>

        <ul className="order-card__facts">
          <li className="order-card__fact">
            <span className="order-card__fact-label">Order ID</span>
            <span className="order-card__fact-value order-card__fact-value--id">
              <code>{formatOrderId(order.id)}</code>
              <button
                type="button"
                className="order-card__copy-id"
                onClick={() => void copyOrderId()}
                aria-label="Copy order ID"
              >
                {idCopied ? <Icons.Check size={14} /> : <Icons.Copy size={14} />}
              </button>
            </span>
          </li>
          <li className="order-card__fact">
            <span className="order-card__fact-label">Status</span>
            <span className="order-card__fact-value">{formatOrderStatus(order.status)}</span>
          </li>
          {order.gateway && (
            <li className="order-card__fact">
              <span className="order-card__fact-label">Payment</span>
              <span className="order-card__fact-value capitalize">{order.gateway}</span>
            </li>
          )}
          <li className="order-card__fact">
            <span className="order-card__fact-label">Total paid</span>
            <span className="order-card__fact-value order-card__fact-value--strong">
              {formatMoney(order.total, order.currency)}
            </span>
          </li>
        </ul>

        {order.items.length > 0 && (
          <section className="order-card__section">
            <h4 className="order-card__section-title">Items</h4>
            <ul className="order-card__lines">
              {order.items.map((item, i) => (
                <li key={`${order.id}-item-${i}`} className="order-card__line">
                  <div className="order-card__line-info">
                    <span className="order-card__line-name">{item.name}</span>
                    {(item.variantName || item.quantity > 1) && (
                      <span className="order-card__line-meta">
                        {[item.variantName, item.quantity > 1 ? `Qty ${item.quantity}` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                  <span className="order-card__line-price">{itemAmount(item, order.currency)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {order.licenseKeys.length > 0 && (
          <section className="order-card__section order-card__section--keys">
            <h4 className="order-card__section-title">
              <Icons.License size={14} />
              License keys
            </h4>
            {order.licenseKeys.map((key) => (
              <OrderKeyBlock key={key} licenseKey={key} />
            ))}
            <Link to="/dashboard/licenses" className="order-card__link">
              View all keys
              <Icons.ArrowRight size={14} />
            </Link>
          </section>
        )}
      </div>
    </motion.article>
  );
}
