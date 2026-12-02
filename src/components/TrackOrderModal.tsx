import React, { useState } from 'react';
import { Check, PackageSearch, RotateCcw, Store, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';
import { Order, OrderStatus } from '../types/store';

interface TrackOrderModalProps {
  open: boolean;
  onClose: () => void;
  onRequestSupport?: () => void;
}

const DELIVERY_STEPS: { label: string; statusMatch: OrderStatus[] }[] = [
  { label: 'Order Placed', statusMatch: ['Pending', 'Processing', 'Packing & Shipping', 'Courier Pickup', 'Out for Delivery', 'Delivered'] },
  { label: 'Packing & Shipping', statusMatch: ['Packing & Shipping', 'Courier Pickup', 'Out for Delivery', 'Delivered'] },
  { label: 'Courier Pickup', statusMatch: ['Courier Pickup', 'Out for Delivery', 'Delivered'] },
  { label: 'Out for Delivery', statusMatch: ['Out for Delivery', 'Delivered'] },
  { label: 'Delivered', statusMatch: ['Delivered'] },
];

function stepIndex(status: OrderStatus): number {
  if (status === 'Delivered') return 4;
  if (status === 'Out for Delivery') return 3;
  if (status === 'Courier Pickup') return 2;
  if (status === 'Packing & Shipping') return 1;
  return 0;
}

export function TrackOrderModal({ open, onClose, onRequestSupport }: TrackOrderModalProps) {
  const { orders } = useStore();
  const [query, setQuery] = useState('#IRM10003');
  const [result, setResult] = useState<Order | null>(() => orders[0] ?? null);
  const [searched, setSearched] = useState(false);

  if (!open) return null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim().toLowerCase();
    const normalizedId = clean.startsWith('#') ? clean : `#${clean}`;
    const found =
      orders.find(
        (o) =>
          o.id.toLowerCase() === normalizedId ||
          o.id.toLowerCase() === clean ||
          o.customerPhone.replace(/\D/g, '').includes(clean.replace(/\D/g, '')) ||
          o.subOrders.some(
            (so) =>
              so.id.toLowerCase() === clean ||
              so.trackingNumber.toLowerCase() === clean
          )
      ) ?? null;
    setResult(found);
    setSearched(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#112218]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-order-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-[#E2E8E4] rounded-2xl shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="track-order-title" className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
              Track Order &amp; Seller Sub-Orders
            </h2>
            <p className="text-xs text-[#55665C] mt-1">
              Search by Order ID (#IRM10003), Sub-Order ID, Courier Tracking #, or Phone.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[#E2E8E4] hover:bg-[#F6F8F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleLookup} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <PackageSearch className="w-4 h-4 text-[#55665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="#IRM10003, TCS-77890124, or 0345-2219087"
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full focus:outline-none focus:border-[#0E4D2D]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] transition-colors cursor-pointer whitespace-nowrap"
          >
            Locate Order
          </button>
        </form>

        <div className="mt-5">
          {!result && searched ? (
            <div className="p-6 bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl text-center text-xs text-[#55665C]">
              No matching order found. Try #IRM10003, #IRM10002, #IRM10001 or call 0302-4493640.
            </div>
          ) : result ? (
            <div className="space-y-4">
              <div className="bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-sm font-bold text-[#112218]">
                    {result.id}
                  </span>
                  <span className="mx-2 text-[#55665C]">·</span>
                  <span className="text-xs text-[#55665C]">
                    {result.customerName} ({result.city})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-[#0E4D2D] tabular-nums">
                    {formatPKR(result.totalAmount)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8E4] font-semibold text-[#112218]">
                    {result.subOrders.length} Sub-Order(s)
                  </span>
                </div>
              </div>

              {/* Each Seller Sub-Order with Individual Courier & 5-Step Progress */}
              <div className="space-y-3">
                {result.subOrders.map((so) => {
                  const activeStep = stepIndex(so.status);
                  return (
                    <div
                      key={so.id}
                      className="border border-[#E2E8E4] rounded-2xl p-4 bg-white space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8E4]">
                        <div className="flex items-center gap-2 text-xs">
                          <Store className="w-3.5 h-3.5 text-[#0E4D2D]" />
                          <span className="font-bold text-[#112218]">{so.subOrderNumber}</span>
                          <span className="text-[#55665C]">·</span>
                          <span className="font-semibold text-[#0E4D2D]">{so.sellerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E4] font-semibold text-[#112218]">
                            <Truck className="w-3 h-3 text-[#0E4D2D]" />
                            {so.courier}: {so.trackingNumber}
                          </span>
                        </div>
                      </div>

                      {so.status !== 'Cancelled' ? (
                        <div className="grid grid-cols-5 gap-1.5">
                          {DELIVERY_STEPS.map((st, idx) => {
                            const done = idx <= activeStep;
                            return (
                              <div key={st.label} className="space-y-1.5">
                                <div
                                  className={`h-1.5 w-full rounded-full ${
                                    done ? 'bg-[#0E4D2D]' : 'bg-[#E2E8E4]'
                                  }`}
                                />
                                <div className="flex items-center gap-1 text-[10px] font-medium leading-tight">
                                  {done && <Check className="w-2.5 h-2.5 text-[#0E4D2D] shrink-0" />}
                                  <span className={done ? 'text-[#112218] font-semibold' : 'text-[#55665C]'}>
                                    {st.label}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-rose-700 font-medium">Sub-order cancelled.</p>
                      )}

                      <div className="pt-2 border-t border-[#E2E8E4]/70 space-y-1 text-xs">
                        {so.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span className="text-[#112218]">
                              {item.quantity} × {item.name} ({item.variant})
                            </span>
                            <span className="tabular-nums font-semibold">
                              {formatPKR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {onRequestSupport && (
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-[#55665C]">Need a return or courier update?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestSupport();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#0E4D2D] text-[#0E4D2D] font-semibold hover:bg-[#0E4D2D] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Return / Support Desk
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
