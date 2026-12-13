import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, OrderReceipt } from '../types';

interface ShoppingBagDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export const ShoppingBagDrawer: React.FC<ShoppingBagDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && items.length > 0) {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) {
      setFormError('Please fill in your name, email, and shipping address.');
      return;
    }
    setFormError('');
    const orderNum = `VT-${Math.floor(1000 + Math.random() * 9000)}`;
    setReceipt({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      items: [...items],
      subtotal,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    });
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setReceipt(null);
      setCustomerName('');
      setCustomerEmail('');
      setShippingAddress('');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleCloseAndReset}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAFAF8] border-l border-[#E5E3DD] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="h-16 px-5 border-b border-[#E5E3DD] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="w-8 h-8 -ml-1 flex items-center justify-center rounded-md text-[#141413] hover:bg-[#F2F1EE]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-base font-bold text-[#141413]">
              {step === 'bag' && `Shopping Bag (${totalCount})`}
              {step === 'checkout' && 'Demo Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[#141413] hover:bg-[#F2F1EE] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F2F1EE] border border-[#E5E3DD] flex items-center justify-center mb-4">
                    <ShoppingBag
                      className="w-5 h-5 text-[#6A6760]"
                      strokeWidth={1.75}
                    />
                  </div>
                  <p className="text-base font-semibold text-[#141413]">
                    Your shopping bag is empty
                  </p>
                  <p className="text-sm text-[#6A6760] mt-1 max-w-xs">
                    Browse the catalog or ask the Style &amp; Size Assistant for
                    a tailored fit recommendation.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 h-10 px-5 bg-[#141413] text-[#FAFAF8] text-sm font-medium rounded-lg hover:bg-[#2B2B29] transition-colors"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E3DD]">
                  {items.map((item) => (
                    <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                      <div className="w-20 h-24 rounded-lg bg-[#EAE8E3] overflow-hidden shrink-0 border border-[#E5E3DD]">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#141413] leading-snug truncate">
                              {item.product.name}
                            </h3>
                            <span className="text-sm font-semibold text-[#141413] tabular-nums shrink-0">
                              ${item.product.price * item.quantity}
                            </span>
                          </div>
                          <p className="text-xs text-[#6A6760] mt-1">
                            {item.color.name} <span aria-hidden="true">·</span>{' '}
                            Size {item.size}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border border-[#E5E3DD] rounded-lg bg-white">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.product.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#141413] hover:bg-[#F2F1EE] rounded-l-lg transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums text-[#141413]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.product.name}`}
                              className="w-8 h-8 flex items-center justify-center text-[#141413] hover:bg-[#F2F1EE] rounded-r-lg transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${item.product.name} from bag`}
                            className="inline-flex items-center gap-1 text-xs text-[#6A6760] hover:text-[#991B1B] transition-colors py-1 px-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="demo-checkout-form"
              onSubmit={handlePlaceOrder}
              className="space-y-4"
            >
              <div className="p-3.5 bg-[#F2F1EE] border border-[#E5E3DD] rounded-lg flex gap-2.5 text-xs text-[#5C5A55] leading-relaxed">
                <Info
                  className="w-4 h-4 text-[#141413] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Payment gateway &amp; shipping charges are configured per
                  client. Submitting this form simulates an instant order
                  confirmation without charging a card.
                </span>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E5E3DD] rounded-lg text-[#141413] placeholder:text-[#8E8A82] focus:border-[#141413] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-[#E5E3DD] rounded-lg text-[#141413] placeholder:text-[#8E8A82] focus:border-[#141413] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#141413]"
                >
                  Shipping Address
                </label>
                <textarea
                  id="checkout-address"
                  required
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="420 Crosby Street, Suite 4B, New York, NY 10012"
                  className="w-full p-3.5 text-sm bg-white border border-[#E5E3DD] rounded-lg text-[#141413] placeholder:text-[#8E8A82] focus:border-[#141413] outline-none resize-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#991B1B]" role="alert">
                  {formError}
                </p>
              )}

              <div className="pt-2 border-t border-[#E5E3DD] space-y-2">
                <div className="text-xs font-semibold text-[#141413]">
                  Order Summary ({totalCount} {totalCount === 1 ? 'piece' : 'pieces'})
                </div>
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-xs text-[#5C5A55]"
                  >
                    <span className="truncate pr-3">
                      {item.quantity}x {item.product.name} ({item.size},{' '}
                      {item.color.name})
                    </span>
                    <span className="font-mono tabular-nums text-[#141413] shrink-0">
                      ${item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </form>
          )}

          {step === 'confirmed' && receipt && (
            <div className="py-4 space-y-5">
              <div className="p-5 bg-white border border-[#E5E3DD] rounded-xl space-y-3">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E5631]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Order #{receipt.orderNumber} Confirmed
                </div>
                <p className="text-sm text-[#5C5A55] leading-relaxed">
                  Thank you, <span className="font-medium text-[#141413]">{receipt.customerName}</span>. Your simulated order receipt has been generated for demonstration.
                </p>
                <div className="pt-2 border-t border-[#F0EFEA] text-xs text-[#6A6760] space-y-1">
                  <div>Confirmation Email: {receipt.customerEmail}</div>
                  <div>Destination: {receipt.shippingAddress}</div>
                  <div className="font-mono">Placed at {receipt.createdAt}</div>
                </div>
              </div>

              <div className="p-4 bg-[#F2F1EE] border border-[#E5E3DD] rounded-xl space-y-2.5">
                <div className="text-xs font-semibold text-[#141413]">
                  Receipt Breakdown
                </div>
                {receipt.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-xs text-[#5C5A55]"
                  >
                    <span>
                      {item.quantity}x {item.product.name} · {item.size} ·{' '}
                      {item.color.name}
                    </span>
                    <span className="font-mono tabular-nums text-[#141413]">
                      ${item.product.price * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="pt-2.5 border-t border-[#E5E3DD] flex items-center justify-between text-sm font-semibold text-[#141413]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${receipt.subtotal}</span>
                </div>
                <p className="text-[11px] text-[#6A6760] leading-relaxed">
                  Note: Payment gateway &amp; shipping charges are configured per
                  client in live deployments.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {step === 'bag' && items.length > 0 && (
          <div className="p-5 border-t border-[#E5E3DD] bg-white space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#5C5A55]">Subtotal</span>
              <span className="text-lg font-bold text-[#141413] tabular-nums">
                ${subtotal}
              </span>
            </div>
            <p className="text-xs text-[#6A6760] leading-relaxed">
              Payment gateway &amp; shipping charges are configured per client.
            </p>
            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="w-full h-12 bg-[#141413] text-[#FAFAF8] text-sm font-semibold rounded-lg hover:bg-[#2B2B29] active:scale-[0.99] transition-all"
            >
              Proceed to Checkout
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="p-5 border-t border-[#E5E3DD] bg-white space-y-3 shrink-0">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5C5A55]">Demo Total</span>
              <span className="text-lg font-bold text-[#141413] tabular-nums">
                ${subtotal}
              </span>
            </div>
            <button
              type="submit"
              form="demo-checkout-form"
              className="w-full h-12 bg-[#141413] text-[#FAFAF8] text-sm font-semibold rounded-lg hover:bg-[#2B2B29] active:scale-[0.99] transition-all"
            >
              Confirm Demo Order
            </button>
          </div>
        )}

        {step === 'confirmed' && (
          <div className="p-5 border-t border-[#E5E3DD] bg-white shrink-0">
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="w-full h-12 bg-[#141413] text-[#FAFAF8] text-sm font-semibold rounded-lg hover:bg-[#2B2B29] transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
