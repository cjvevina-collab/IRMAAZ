import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
  Package,
  RotateCcw,
  ShieldCheck,
  Store,
  TicketCheck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';

interface AuthAccountModalProps {
  open: boolean;
  initialTab?: 'customer' | 'seller' | 'register-seller';
  onClose: () => void;
  onOpenSellerDashboard: () => void;
  onNavigateSupport: () => void;
}

export function AuthAccountModal({
  open,
  initialTab = 'customer',
  onClose,
  onOpenSellerDashboard,
  onNavigateSupport,
}: AuthAccountModalProps) {
  const {
    sellers,
    orders,
    tickets,
    activeCustomerName,
    activeCustomerEmail,
    activeSeller,
    loginCustomer,
    logoutCustomer,
    loginSellerById,
    logoutSeller,
    registerSeller,
    submitReturnRequest,
  } = useStore();

  const [tab, setTab] = useState<'customer' | 'seller' | 'register-seller'>(initialTab);

  // Customer form
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');

  // Seller email login
  const [sellerEmail, setSellerEmail] = useState('');
  const [sellerErr, setSellerErr] = useState('');

  // 4-step Seller Registration form
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('Lahore');
  const [regTagline, setRegTagline] = useState('');
  const [regPayout, setRegPayout] = useState('');
  const [registeredShop, setRegisteredShop] = useState<string | null>(null);

  // Quick Return inline trigger
  const [returnSubId, setReturnSubId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setSellerErr('');
      setRegisteredShop(null);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !custEmail.trim()) return;
    loginCustomer(custName, custEmail);
    setCustName('');
    setCustEmail('');
  };

  const handleSellerEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sellerEmail.trim().toLowerCase();
    const match = sellers.find((s) => s.email.toLowerCase() === clean);
    if (!match) {
      setSellerErr('No seller account found with this email.');
      return;
    }
    setSellerErr('');
    loginSellerById(match.id);
    onClose();
    onOpenSellerDashboard();
  };

  const handleRegisterSeller = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !ownerName.trim() || !regEmail.trim() || !regPhone.trim()) return;
    const created = registerSeller({
      shopName,
      ownerName,
      email: regEmail,
      phone: regPhone,
      city: regCity,
      tagline: regTagline,
      payoutAccount: regPayout,
    });
    setRegisteredShop(created.shopName);
    setShopName('');
    setOwnerName('');
    setRegEmail('');
    setRegPhone('');
    setRegTagline('');
    setRegPayout('');
  };

  const customerOrders = activeCustomerName
    ? orders.filter(
        (o) =>
          o.customerName.toLowerCase().includes(activeCustomerName.toLowerCase()) ||
          (activeCustomerEmail &&
            o.customerEmail.toLowerCase() === activeCustomerEmail.toLowerCase())
      )
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#112218]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Seller Portal"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-[#E2E8E4] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0E4D2D] text-white flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold">IRMAAZ Account &amp; Seller Hub</h2>
            <p className="text-[11px] text-white/80">
              Customer orders, seller shops &amp; verified onboarding
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4 pb-2 border-b border-[#E2E8E4] flex flex-wrap gap-2 bg-[#F6F8F7]">
          <button
            type="button"
            onClick={() => setTab('customer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full cursor-pointer ${
              tab === 'customer'
                ? 'bg-[#0E4D2D] text-white'
                : 'bg-white border border-[#E2E8E4] text-[#55665C]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Customer Account
          </button>
          <button
            type="button"
            onClick={() => setTab('seller')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full cursor-pointer ${
              tab === 'seller'
                ? 'bg-[#0E4D2D] text-white'
                : 'bg-white border border-[#E2E8E4] text-[#55665C]'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            Seller Dashboard
          </button>
          <button
            type="button"
            onClick={() => setTab('register-seller')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full cursor-pointer ${
              tab === 'register-seller'
                ? 'bg-[#F2B705] text-[#0E2417] font-bold'
                : 'bg-white border border-[#E2E8E4] text-[#55665C]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Register as Seller
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* TAB 1: CUSTOMER ACCOUNT */}
          {tab === 'customer' && (
            <>
              {activeCustomerName ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-[#F6F8F7] border border-[#E2E8E4] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#55665C]">Signed in Buyer</p>
                      <h3 className="text-base font-bold text-[#112218]">{activeCustomerName}</h3>
                      <p className="text-xs text-[#55665C]">{activeCustomerEmail}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigateSupport();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                      >
                        <TicketCheck className="w-3.5 h-3.5 text-[#F2B705]" />
                        Support ({tickets.length})
                      </button>
                      <button
                        type="button"
                        onClick={logoutCustomer}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E2E8E4] bg-white text-xs font-semibold rounded-full hover:border-rose-300 hover:text-rose-700 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0E4D2D] mb-2.5 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" />
                      My Orders &amp; Seller Sub-Orders ({customerOrders.length})
                    </h4>

                    {customerOrders.length === 0 ? (
                      <p className="text-xs text-[#55665C] p-4 rounded-xl border border-[#E2E8E4]">
                        No orders matched this name yet. Place an order or sign in as Ayesha Malik /
                        Ali Raza to preview live multi-seller orders.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {customerOrders.map((ord) => (
                          <div
                            key={ord.id}
                            className="border border-[#E2E8E4] rounded-xl p-4 space-y-2.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono-tabular font-bold text-[#112218]">
                                {ord.id} · {ord.createdAt}
                              </span>
                              <span className="font-bold text-[#0E4D2D] tabular-nums">
                                {formatPKR(ord.totalAmount)}
                              </span>
                            </div>
                            <div className="space-y-2">
                              {ord.subOrders.map((so) => (
                                <div
                                  key={so.id}
                                  className="p-2.5 rounded-lg bg-[#F6F8F7] flex flex-wrap items-center justify-between gap-2 text-[11px]"
                                >
                                  <div>
                                    <span className="font-bold text-[#112218]">
                                      {so.subOrderNumber} · {so.sellerName}
                                    </span>
                                    <p className="text-[#55665C]">
                                      {so.courier} · Tracking: {so.trackingNumber} · {so.status}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setReturnSubId(returnSubId === so.id ? null : so.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E2E8E4] text-[10px] font-semibold text-[#0E4D2D] hover:border-[#0E4D2D] cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    Return
                                  </button>

                                  {returnSubId === so.id && (
                                    <div className="w-full pt-2 flex gap-2">
                                      <input
                                        type="text"
                                        value={returnReason}
                                        onChange={(e) => setReturnReason(e.target.value)}
                                        placeholder="Reason for return / exchange..."
                                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#E2E8E4] rounded-lg"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (!returnReason.trim()) return;
                                          submitReturnRequest({
                                            orderId: ord.id,
                                            subOrderId: so.id,
                                            customerName: ord.customerName,
                                            productName: so.items[0]?.name || 'Order Item',
                                            reason: returnReason,
                                          });
                                          setReturnReason('');
                                          setReturnSubId(null);
                                        }}
                                        className="px-3 py-1.5 bg-[#0E4D2D] text-white text-[11px] font-semibold rounded-lg cursor-pointer"
                                      >
                                        Submit
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <form onSubmit={handleCustomerSubmit} className="space-y-3">
                    <h3 className="text-sm font-bold text-[#112218]">Sign In or Create Account</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder="Full Name *"
                        className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                      <input
                        type="email"
                        required
                        value={custEmail}
                        onChange={(e) => setCustEmail(e.target.value)}
                        placeholder="Email Address *"
                        className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
                    >
                      Continue to Account
                    </button>
                  </form>

                  <div className="pt-4 border-t border-[#E2E8E4]">
                    <p className="text-[11px] font-semibold text-[#55665C] mb-2">
                      Quick Buyer Preview (Existing Multi-Seller Orders)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { name: 'Ayesha Malik', email: 'ayesha.malik@example.pk' },
                        { name: 'Sara Khan', email: 'sara.khan@example.pk' },
                        { name: 'Ali Raza', email: 'ali.raza@example.pk' },
                      ].map((demo) => (
                        <button
                          key={demo.email}
                          type="button"
                          onClick={() => loginCustomer(demo.name, demo.email)}
                          className="px-3.5 py-1.5 rounded-full border border-[#E2E8E4] bg-[#F6F8F7] hover:border-[#0E4D2D] text-xs font-semibold text-[#112218] cursor-pointer"
                        >
                          {demo.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: SELLER PORTAL SIGN-IN */}
          {tab === 'seller' && (
            <div className="space-y-5">
              {activeSeller && (
                <div className="p-4 rounded-2xl bg-[#0E4D2D] text-white flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#F2B705] font-semibold">
                      Active Seller Session · {activeSeller.status}
                    </p>
                    <h3 className="text-base font-bold">{activeSeller.shopName}</h3>
                    <p className="text-xs text-white/80">
                      {activeSeller.ownerName} · {activeSeller.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenSellerDashboard();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full cursor-pointer"
                    >
                      Open Seller Dashboard
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={logoutSeller}
                      className="px-3 py-2 bg-white/15 text-white text-xs rounded-full cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSellerEmailSignIn} className="space-y-3">
                <h3 className="text-sm font-bold text-[#112218]">Seller Sign In by Registered Email</h3>
                {sellerErr && <p className="text-xs text-rose-600">{sellerErr}</p>}
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={sellerEmail}
                    onChange={(e) => setSellerEmail(e.target.value)}
                    placeholder="e.g. ali@fashionstore.pk"
                    className="flex-1 px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                  >
                    Enter Seller Panel
                  </button>
                </div>
              </form>

              <div className="pt-3 border-t border-[#E2E8E4]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#55665C] mb-2.5">
                  Registered Vendor Storefronts (Quick Access)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sellers.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        loginSellerById(s.id);
                        onClose();
                        onOpenSellerDashboard();
                      }}
                      className="p-3 rounded-xl border border-[#E2E8E4] bg-[#F6F8F7] hover:border-[#0E4D2D] text-left flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#112218] truncate">{s.shopName}</p>
                        <p className="text-[11px] text-[#55665C] truncate">
                          {s.ownerName} · {s.city}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          s.status === 'Approved'
                            ? 'bg-emerald-100 text-[#0E4D2D]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.status === 'Approved' ? 'Live' : 'Pending'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 4-STEP SELLER REGISTRATION */}
          {tab === 'register-seller' && (
            <div className="space-y-5">
              {/* 4-Step Visual Process */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                {[
                  '1. Seller Registration',
                  '2. Admin Verification',
                  '3. Approval & Activation',
                  '4. Start Selling',
                ].map((stepLabel, idx) => (
                  <div
                    key={stepLabel}
                    className={`p-2.5 rounded-xl border text-center font-semibold ${
                      idx === 0
                        ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                        : 'bg-[#F6F8F7] text-[#55665C] border-[#E2E8E4]'
                    }`}
                  >
                    {stepLabel}
                  </div>
                ))}
              </div>

              {registeredShop ? (
                <div className="p-5 rounded-2xl bg-[#F6F8F7] border border-[#0E4D2D]/30 space-y-3">
                  <div className="flex items-center gap-2 text-[#0E4D2D]">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="text-sm font-bold">
                      {registeredShop} Registered — Pending Admin Verification
                    </h3>
                  </div>
                  <p className="text-xs text-[#55665C]">
                    Your individual Seller Dashboard is ready. Upload catalog items while our Admin
                    team verifies and activates your storefront.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSellerDashboard();
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                  >
                    Go to My Seller Dashboard
                    <ArrowRight className="w-3.5 h-3.5 text-[#F2B705]" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegisterSeller} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="Shop Name (e.g. Lahore Heritage Hub) *"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Owner Full Name *"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="Business Email *"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="WhatsApp / Mobile *"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="City (Lahore)"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={regTagline}
                      onChange={(e) => setRegTagline(e.target.value)}
                      placeholder="Shop Tagline (e.g. Best Quality | Best Style)"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <input
                      type="text"
                      value={regPayout}
                      onChange={(e) => setRegPayout(e.target.value)}
                      placeholder="Bank IBAN / Raast Payout Account"
                      className="px-3.5 py-2.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#0E4D2D] text-white text-xs font-bold rounded-full hover:bg-[#09361F] cursor-pointer"
                  >
                    Submit Seller Application
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
