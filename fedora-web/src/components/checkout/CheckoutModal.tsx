import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icons } from '../Icons';
import { DISCORD_URL } from '../../lib/config';

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  thumb: string;
  total: number;
  komerzaReady: boolean;
  missingKomerza: boolean;
  onSubmit: (email: string) => Promise<void>;
  loading: boolean;
  error: string;
}

export function CheckoutModal({
  open,
  onClose,
  title,
  subtitle,
  thumb,
  total,
  komerzaReady,
  missingKomerza,
  onSubmit,
  loading,
  error,
}: CheckoutModalProps) {
  const [email, setEmail] = useState('');
  const [showCoupon, setShowCoupon] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [robuxOpen, setRobuxOpen] = useState(false);

  const emailOk = isValidEmail(email);
  const canPay = emailOk && komerzaReady && !loading;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setEmail('');
      setShowCoupon(false);
      setCoupon('');
      setRobuxOpen(false);
    }
  }, [open]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk) return;
    await onSubmit(email.trim());
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="checkout-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            className="checkout-modal-overlay__backdrop"
            aria-label="Close checkout"
            onClick={onClose}
          />

          <motion.div
            className="checkout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <header className="checkout-modal__head">
              <button type="button" className="checkout-modal__close" aria-label="Close" onClick={onClose}>
                <Icons.X size={18} />
              </button>
              <div className="checkout-modal__order">
                <div className="checkout-modal__thumb">
                  <img
                    src={thumb}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = '/fedora-logo-nobg.png';
                    }}
                  />
                </div>
                <div className="checkout-modal__order-text">
                  <p className="checkout-modal__eyebrow">Your order</p>
                  <h2 id="checkout-modal-title" className="checkout-modal__product">
                    {title}
                  </h2>
                  <p className="checkout-modal__variant">{subtitle}</p>
                </div>
              </div>
              <div className="checkout-modal__due">
                <span className="checkout-modal__due-label">Total due</span>
                <span className="checkout-modal__due-price">${total.toFixed(2)}</span>
              </div>
            </header>

            {(!komerzaReady || missingKomerza) && (
              <div className="checkout-modal__warn">
                Add Komerza IDs in <code>src/types.ts</code> to enable checkout.
              </div>
            )}

            <form onSubmit={handleSubmit} className="checkout-modal__form">
              <label className="checkout-modal__label" htmlFor="checkout-email">
                Email address
              </label>
              <div
                className={`checkout-modal__input-wrap ${email && !emailOk ? 'checkout-modal__input-wrap--error' : ''}`}
              >
                <Icons.Mail size={18} className="checkout-modal__input-icon" />
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="checkout-modal__input"
                  disabled={loading}
                />
              </div>
              <p className="checkout-modal__hint">Your key and receipt will be sent here.</p>

              {!showCoupon ? (
                <button
                  type="button"
                  className="checkout-modal__coupon-link"
                  onClick={() => setShowCoupon(true)}
                >
                  Have a coupon code?
                </button>
              ) : (
                <div className="checkout-modal__coupon">
                  <input
                    type="text"
                    placeholder="Enter coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="checkout-modal__input checkout-modal__input--plain"
                    disabled={loading}
                  />
                  <p className="checkout-modal__hint">Applied at payment — Komerza checkout.</p>
                </div>
              )}

              {error && <p className="checkout-modal__error">{error}</p>}

              <button
                type="submit"
                disabled={!canPay}
                className={`checkout-modal__continue ${canPay ? 'checkout-modal__continue--ready' : ''}`}
              >
                {loading ? (
                  <>
                    <Icons.Pulse size={18} className="animate-pulse" />
                    Opening payment…
                  </>
                ) : (
                  'Continue to Payment'
                )}
              </button>

              <div className="checkout-modal__or">
                <span>OR</span>
              </div>

              <button
                type="button"
                className={`checkout-modal__alt ${robuxOpen ? 'checkout-modal__alt--open' : ''}`}
                onClick={() => setRobuxOpen((v) => !v)}
              >
                <span className="checkout-modal__alt-icon">
                  <Icons.Robux size={18} />
                </span>
                <span className="checkout-modal__alt-text">
                  <strong>Pay with Robux</strong>
                  <span>Instant keys via our Discord</span>
                </span>
                <Icons.ChevronDown
                  size={18}
                  className={`checkout-modal__alt-chevron ${robuxOpen ? 'checkout-modal__alt-chevron--open' : ''}`}
                />
              </button>

              {robuxOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="checkout-modal__alt-body"
                >
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Open a ticket in our Discord to pay with Robux. Staff will send your key after
                    payment is confirmed.
                  </p>
                  <a
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary mt-3 w-full justify-center py-2.5 text-sm"
                  >
                    <Icons.Discord size={16} />
                    Open Discord
                  </a>
                </motion.div>
              )}

              <div className="checkout-modal__promos">
                <div className="checkout-modal__promo">
                  <Icons.Gift size={15} className="checkout-modal__promo-icon" />
                  <span>Free 24H key — complete tasks on our Free page!</span>
                </div>
                <div className="checkout-modal__promo">
                  <Icons.Tag size={15} className="checkout-modal__promo-icon" />
                  <span>Existing buyer? Verify in our Discord and get up to 10% discount</span>
                </div>
              </div>
            </form>

            <footer className="checkout-modal__foot">
              <div className="checkout-modal__foot-row">
                <span className="checkout-modal__secure">
                  <Icons.Lock size={13} />
                  Secure checkout
                </span>
                <span className="checkout-modal__foot-divider" aria-hidden />
                <button type="button" className="checkout-modal__cancel" onClick={onClose}>
                  Cancel
                </button>
              </div>
              <div className="checkout-modal__payments" aria-label="Accepted payment methods">
                <span className="checkout-modal__pay-visa">VISA</span>
                <span className="checkout-modal__pay-mc" role="img" aria-label="Mastercard">
                  <i />
                  <i />
                </span>
                <span className="checkout-modal__pay-coin" role="img" aria-label="Bitcoin">
                  ₿
                </span>
                <span className="checkout-modal__pay-coin" role="img" aria-label="Ethereum">
                  Ξ
                </span>
                <span className="checkout-modal__pay-more">&amp; more</span>
              </div>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
