import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';
import { Order, PaymentMethod } from '../types/store';
import { ImageWithFallback } from './BrandMark';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Sialkot',
  'Peshawar',
];

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const {
    cart,
    products,
    promos,
    settings,
    cartSubtotal,
    activeCustomerName,
    activeCustomerEmail,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const [customerName, setCustomerName] = useState(activeCustomerName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(activeCustomerEmail || '');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (activeCustomerName && !customerName) setCustomerName(activeCustomerName);
    if (activeCustomerEmail && !customerEmail) setCustomerEmail(activeCustomerEmail);
  }, [activeCustomerName, activeCustomerEmail, customerName, customerEmail]);

  const resolvedItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products]
  );

  const distinctSellerCount = useMemo(
    () => new Set(resolvedItems.map((i) => i.product.sellerId)).size,
    [resolvedItems]
  );

  const discountAmount = useMemo(() => {
    if (!appliedPromoCode) return 0;
    const promo = promos.find((p) => p.code === appliedPromoCode && p.active);
    if (!promo || cartSubtotal < promo.minOrder) return 0;
    return promo.type === 'percentage'
      ? Math.round((cartSubtotal * promo.value) / 100)
      : promo.value;
  }, [appliedPromoCode, promos, cartSubtotal]);

  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingFee =
    resolvedItems.length === 0 ||
    paymentMethod === 'Showroom Pickup' ||
    discountedSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.standardShippingFee;

  const grandTotal = discountedSubtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, settings.freeShippingThreshold - discountedSubtotal);

  const handleApplyPromo = () => {
    const clean = promoInput.trim().toUpperCase();
    if (!clean) return;
    const found = promos.find((p) => p.code === clean);
    if (!found || !found.active) {
      setPromoFeedback({ type: 'err', text: 'Promo code is invalid or expired.' });
      setAppliedPromoCode('');
      return;
    }
    if (cartSubtotal < found.minOrder) {
      setPromoFeedback({
        type: 'err',
        text: `Minimum order of ${formatPKR(found.minOrder)} required for ${found.code}.`,
      });
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoFeedback({ type: 'ok', text: `${found.code} applied — ${found.description}` });
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setFormError('Please enter your full name, mobile number, and delivery address.');
      return;
    }
    setFormError('');
    const order = placeOrder({
      customerName,
      customerPhone,
      customerEmail,
      city,
      address,
      paymentMethod,
      promoCode: appliedPromoCode || undefined,
    });
    setConfirmedOrder(order);
    setStep('confirmed');
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
      setAppliedPromoCode('');
      setPromoFeedback(null);
    }
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#112218]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Multi-Vendor Shopping Bag and Checkout"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-[#E2E8E4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E8E4] flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#112218]">
              {step === 'bag' && 'Multi-Seller Bag'}
              {step === 'checkout' && 'Unified Checkout'}
              {step === 'confirmed' && 'Order & Sub-Orders Created'}
            </h2>
            <p className="text-xs text-[#55665C] mt-0.5">
              {step === 'bag' &&
                `${resolvedItems.reduce((s, i) => s + i.quantity, 0)} items from ${distinctSellerCount} seller(s)`}
              {step === 'checkout' && 'Single checkout · Automatic seller-wise fulfillment'}
              {step === 'confirmed' && 'Each seller manages their own sub-order'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-full flex items-center justify-center border border-[#E2E8E4] text-[#112218] hover:bg-[#F6F8F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-5 py-2">
              <div className="p-5 bg-[#F6F8F7] border border-[#0E4D2D]/25 rounded-2xl">
                <div className="flex items-center gap-3 text-[#0E4D2D]">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#55665C]">Parent Order Reference</p>
                    <h3 className="font-mono-tabular text-xl font-bold text-[#112218]">
                      {confirmedOrder.id} · {confirmedOrder.subOrders.length} Sub-Order(s)
                    </h3>
                  </div>
                </div>
                <p className="text-xs text-[#55665C] mt-2.5 leading-relaxed">
                  Your multi-vendor order has been split by seller. SMS/WhatsApp dispatch alerts go to{' '}
                  <span className="text-[#112218] font-semibold">{confirmedOrder.customerPhone}</span>.
                </p>
              </div>

              {/* After Checkout Seller-Wise Sub-Orders Breakdown */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0E4D2D]">
                  After Checkout · Seller Sub-Orders
                </h4>
                {confirmedOrder.subOrders.map((so) => (
                  <div
                    key={so.id}
                    className="p-4 rounded-xl border border-[#E2E8E4] bg-white space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#112218]">
                        {so.subOrderNumber} · {so.sellerName}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                        {so.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#55665C]">
                      <span className="inline-flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#0E4D2D]" />
                        {so.courier} · {so.trackingNumber}
                      </span>
                      <span className="font-bold text-[#0E4D2D] tabular-nums">
                        {formatPKR(so.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#55665C]">Recipient</span>
                  <span className="font-semibold text-[#112218]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#55665C]">Destination</span>
                  <span className="font-medium text-[#112218] text-right max-w-[240px]">
                    {confirmedOrder.address}, {confirmedOrder.city}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#55665C]">Payment</span>
                  <span className="font-medium text-[#112218]">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="border-t border-[#E2E8E4] pt-2.5 flex justify-between text-sm font-bold">
                  <span>Total Payable</span>
                  <span className="text-[#0E4D2D] tabular-nums">
                    {formatPKR(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full min-h-[44px] bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-full flex items-center justify-center bg-[#F6F8F7] text-[#0E4D2D] mb-4">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#112218]">Your bag is empty</h3>
              <p className="text-xs text-[#55665C] mt-2 max-w-xs">
                Add products from IRMAAZ Official Store and verified independent sellers in a single cart.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-6 py-2.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
              >
                Browse Marketplace
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {distinctSellerCount > 1 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-center gap-2">
                  <Store className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    Multi-seller cart: Checkout will automatically generate{' '}
                    <strong>{distinctSellerCount} seller sub-orders</strong> with separate tracking.
                  </span>
                </div>
              )}

              <div className="p-3.5 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl text-xs text-[#112218]">
                {remainingForFreeShipping === 0 ? (
                  <span className="font-semibold text-[#0E4D2D]">
                    Complimentary nationwide insured delivery unlocked.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatPKR(remainingForFreeShipping)}</strong>{' '}
                    more for complimentary nationwide delivery.
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#E2E8E4] border-t border-b border-[#E2E8E4]">
                {resolvedItems.map((item) => (
                  <div key={`${item.productId}-${item.variant}`} className="py-4 flex gap-3.5">
                    <div className="w-20 h-20 rounded-xl bg-[#F6F8F7] shrink-0 overflow-hidden">
                      <ImageWithFallback
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-[#112218] truncate">
                            {item.product.name}
                          </h3>
                          <p className="text-[11px] font-semibold text-[#0E4D2D]">
                            Seller: {item.product.sellerName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variant)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-[#55665C] hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#55665C] mt-0.5">{item.variant}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#E2E8E4] rounded-full bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity - 1)
                            }
                            aria-label="Decrease item quantity"
                            className="w-7 h-7 flex items-center justify-center hover:text-[#0E4D2D] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.variant, item.quantity + 1)
                            }
                            aria-label="Increase item quantity"
                            className="w-7 h-7 flex items-center justify-center hover:text-[#0E4D2D] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#0E4D2D] tabular-nums">
                          {formatPKR(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="promo-code-input"
                  className="block text-xs font-semibold text-[#55665C] mb-1.5"
                >
                  Promo Code (try IRMAAZ10)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#55665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="promo-code-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full focus:outline-none focus:border-[#0E4D2D] uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-4 py-2 text-xs font-semibold rounded-full border border-[#0E4D2D] text-[#0E4D2D] hover:bg-[#0E4D2D] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`mt-1.5 text-xs ${
                      promoFeedback.type === 'ok' ? 'text-[#0E4D2D]' : 'text-rose-600'
                    }`}
                  >
                    {promoFeedback.text}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#55665C] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#55665C] mb-1">
                    Mobile / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#55665C] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55665C] mb-1">City *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55665C] mb-1">
                  Street Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Office No, Street, Sector or Block"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#55665C] mb-2">Payment Method</span>
                <div className="space-y-2">
                  {(
                    [
                      settings.codEnabled ? 'Cash on Delivery' : null,
                      'Bank Transfer / Raast',
                      'Showroom Pickup',
                    ].filter(Boolean) as PaymentMethod[]
                  ).map((method) => (
                    <label
                      key={method}
                      className={`flex items-center justify-between p-3 border rounded-xl text-xs cursor-pointer transition-colors ${
                        paymentMethod === method
                          ? 'border-[#0E4D2D] bg-[#F6F8F7]'
                          : 'border-[#E2E8E4] bg-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-semibold text-[#112218]">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="accent-[#0E4D2D]"
                        />
                        {method}
                      </span>
                      <span className="text-[#55665C]">
                        {method === 'Showroom Pickup' && 'Lucky Center Plaza, Lahore'}
                        {method === 'Cash on Delivery' && 'Pay at doorstep'}
                        {method === 'Bank Transfer / Raast' && 'Instant IBFT'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {step !== 'confirmed' && resolvedItems.length > 0 && (
          <div className="p-5 border-t border-[#E2E8E4] bg-[#F6F8F7] space-y-3.5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#55665C]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#112218] font-medium">{formatPKR(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#0E4D2D] font-semibold">
                  <span>Discount ({appliedPromoCode})</span>
                  <span className="tabular-nums">− {formatPKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#55665C]">
                <span>Shipping</span>
                <span className="tabular-nums text-[#112218]">
                  {shippingFee === 0 ? 'Complimentary' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#112218] pt-2 border-t border-[#E2E8E4]">
                <span>Total</span>
                <span className="tabular-nums text-[#0E4D2D]">{formatPKR(grandTotal)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full min-h-[44px] bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-5 min-h-[44px] border border-[#E2E8E4] bg-white rounded-full text-xs font-semibold text-[#112218] hover:bg-[#F6F8F7] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 min-h-[44px] bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full hover:bg-[#DFA700] transition-colors cursor-pointer"
                >
                  Place Order · {formatPKR(grandTotal)}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
