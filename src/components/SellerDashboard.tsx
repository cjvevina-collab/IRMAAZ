import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgePercent,
  BarChart3,
  Boxes,
  CheckCircle2,
  CreditCard,
  Edit3,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COURIER_PARTNERS, formatPKR, IMAGE_PRESETS } from '../data/initialStoreData';
import { CourierName, OrderStatus, Product } from '../types/store';
import { BrandLogo, ImageWithFallback } from './BrandMark';

interface SellerDashboardProps {
  onBackToStorefront: () => void;
  onVisitOwnShop: (sellerId: string) => void;
  onSignOut: () => void;
}

type SellerTab =
  | 'dashboard'
  | 'my-shop'
  | 'products'
  | 'orders'
  | 'inventory'
  | 'reports'
  | 'commission'
  | 'wallet'
  | 'payouts'
  | 'reviews'
  | 'support'
  | 'settings';

const SUB_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Packing & Shipping',
  'Courier Pickup',
  'Out for Delivery',
  'Delivered',
];

export function SellerDashboard({
  onBackToStorefront,
  onVisitOwnShop,
  onSignOut,
}: SellerDashboardProps) {
  const {
    activeSeller,
    sellers,
    products,
    categories,
    allSubOrders,
    payouts,
    tickets,
    revenueHistory,
    loginSellerById,
    addProduct,
    updateProduct,
    deleteProduct,
    updateSubOrder,
    updateSellerProfile,
    getSellerWallet,
    requestPayout,
    createTicket,
    replyToTicket,
  } = useStore();

  const seller = activeSeller ?? sellers.find((s) => !s.isOfficial) ?? sellers[0];

  const [activeTab, setActiveTab] = useState<SellerTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // My Shop / Settings form
  const [shopForm, setShopForm] = useState({
    shopName: seller.shopName,
    ownerName: seller.ownerName,
    tagline: seller.tagline,
    city: seller.city,
    phone: seller.phone,
    about: seller.about,
    payoutAccount: seller.payoutAccount,
  });

  // Upload Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [pfName, setPfName] = useState('');
  const [pfSubtitle, setPfSubtitle] = useState('');
  const [pfCategory, setPfCategory] = useState(categories[0]?.name || 'Clothing');
  const [pfPrice, setPfPrice] = useState('');
  const [pfCompareAt, setPfCompareAt] = useState('');
  const [pfStock, setPfStock] = useState('15');
  const [pfImage, setPfImage] = useState(IMAGE_PRESETS[7].url);
  const [pfVariants, setPfVariants] = useState('Medium, Large');
  const [pfDesc, setPfDesc] = useState('');

  // Payout form
  const [payoutAmt, setPayoutAmt] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('Bank Transfer (IBAN)');

  // Support ticket
  const [tktSub, setTktSub] = useState('');
  const [tktMsg, setTktMsg] = useState('');
  const [replyDraft, setReplyDraft] = useState('');

  const sellerProducts = useMemo(
    () => products.filter((p) => p.sellerId === seller.id),
    [products, seller.id]
  );

  const sellerOrders = useMemo(
    () => allSubOrders.filter((so) => so.sellerId === seller.id),
    [allSubOrders, seller.id]
  );

  const sellerPayouts = useMemo(
    () => payouts.filter((p) => p.sellerId === seller.id),
    [payouts, seller.id]
  );

  const sellerTickets = useMemo(
    () =>
      tickets.filter(
        (t) =>
          t.requesterRole === 'Seller' &&
          (t.requesterName.toLowerCase().includes(seller.shopName.toLowerCase()) ||
            t.requesterEmail.toLowerCase() === seller.email.toLowerCase())
      ),
    [tickets, seller.shopName, seller.email]
  );

  const wallet = getSellerWallet(seller.id);

  const newOrdersCount = sellerOrders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;
  const processingCount = sellerOrders.filter(
    (o) => o.status === 'Packing & Shipping' || o.status === 'Courier Pickup' || o.status === 'Out for Delivery'
  ).length;
  const deliveredCount = sellerOrders.filter((o) => o.status === 'Delivered').length;

  const openNewProduct = () => {
    setEditingProd(null);
    setPfName('');
    setPfSubtitle('');
    setPfCategory(categories[0]?.name || 'Clothing');
    setPfPrice('');
    setPfCompareAt('');
    setPfStock('12');
    setPfImage(IMAGE_PRESETS[7].url);
    setPfVariants('Medium, Large');
    setPfDesc('');
    setModalOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingProd(p);
    setPfName(p.name);
    setPfSubtitle(p.subtitle);
    setPfCategory(p.category);
    setPfPrice(String(p.price));
    setPfCompareAt(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setPfStock(String(p.stock));
    setPfImage(p.image);
    setPfVariants(p.variants.join(', '));
    setPfDesc(p.description);
    setModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Math.max(0, Number(pfPrice) || 0);
    const compareAt = Number(pfCompareAt) > price ? Number(pfCompareAt) : undefined;
    const stock = Math.max(0, Number(pfStock) || 0);
    const variants = pfVariants
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProd) {
      updateProduct(editingProd.id, {
        name: pfName.trim(),
        subtitle: pfSubtitle.trim() || 'Seller Curated Release',
        category: pfCategory,
        price,
        compareAtPrice: compareAt,
        stock,
        image: pfImage,
        gallery: [pfImage],
        variants: variants.length ? variants : ['Standard'],
        description: pfDesc.trim() || editingProd.description,
      });
    } else {
      addProduct(
        {
          sku: `SLR-${Math.floor(1000 + Math.random() * 8999)}`,
          sellerId: seller.id,
          sellerName: seller.shopName,
          name: pfName.trim(),
          subtitle: pfSubtitle.trim() || 'Independent Seller Release',
          category: pfCategory,
          price,
          compareAtPrice: compareAt,
          stock,
          featured: false,
          isNewArrival: true,
          tag: 'Seller Upload',
          image: pfImage,
          gallery: [pfImage],
          variants: variants.length ? variants : ['Standard'],
          specs: [{ label: 'Seller', value: seller.shopName }],
          description:
            pfDesc.trim() || `Curated product from ${seller.shopName} on IRMAAZ STORE.`,
        },
        Boolean(seller.isOfficial) // Independent seller uploads enter Pending Approval!
      );
    }
    setModalOpen(false);
  };

  const navItems: { id: SellerTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'my-shop', label: 'My Shop', icon: <Store className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" />, badge: sellerProducts.length },
    { id: 'orders', label: 'Orders (Sub-Orders)', icon: <ShoppingCart className="w-4 h-4" />, badge: sellerOrders.length },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    { id: 'reports', label: 'Sales Reports', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'commission', label: 'Commission', icon: <BadgePercent className="w-4 h-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="w-4 h-4" /> },
    { id: 'payouts', label: 'Payouts', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'support', label: 'Support', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const maxRev = Math.max(...revenueHistory.map((r) => r.revenue), 1);

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#112218] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Seller Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[250px] shrink-0 bg-[#0E4D2D] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="px-4 py-3.5 border-b border-white/10 bg-white flex items-center justify-between">
            <BrandLogo variant="light" compact />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#112218]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-3 border-b border-white/10 bg-[#09361F]">
            <p className="text-[10px] uppercase tracking-wider text-[#F2B705] font-bold">
              Seller Dashboard
            </p>
            <p className="text-xs font-bold truncate mt-0.5">{seller.shopName}</p>
            <select
              aria-label="Switch Seller Shop"
              value={seller.id}
              onChange={(e) => loginSellerById(e.target.value)}
              className="mt-2 w-full px-2 py-1 text-[11px] bg-white/10 border border-white/20 rounded-lg text-white"
            >
              {sellers.map((s) => (
                <option key={s.id} value={s.id} className="text-[#112218]">
                  {s.shopName}
                </option>
              ))}
            </select>
          </div>

          <nav className="p-2.5 space-y-0.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F2B705] text-[#0E2417] font-bold'
                      : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        active ? 'bg-[#0E4D2D] text-white' : 'bg-white/15 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="w-full flex items-center justify-center gap-1.5 py-2 bg-white text-[#0E4D2D] text-xs font-bold rounded-full hover:bg-[#F2B705] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Storefront
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white/10 text-white text-xs rounded-full hover:bg-rose-600 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out Seller
          </button>
        </div>
      </aside>

      {/* Main Seller Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8E4] px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E2E8E4] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs truncate">
              <span className="text-[#55665C]">Seller Portal / </span>
              <span className="font-bold text-[#112218]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {seller.status === 'Approved' && (
              <button
                type="button"
                onClick={() => onVisitOwnShop(seller.id)}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 border border-[#E2E8E4] rounded-full text-xs font-semibold hover:border-[#0E4D2D] cursor-pointer"
              >
                Visit My Shop
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#F2B705]" />
              Upload Product
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-8 max-w-[1280px] w-full mx-auto space-y-6">
          {seller.status !== 'Approved' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>Shop Status: {seller.status}</strong> — Step 2 Admin Verification in
                progress. Products uploaded now enter Pending Approval until your shop is activated.
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-200 font-bold">
                Pending Admin Activation
              </span>
            </div>
          )}

          {/* TAB: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { label: 'Total Products', val: `${sellerProducts.length}`, accent: 'text-[#112218]' },
                  { label: 'Total Orders', val: `${sellerOrders.length + seller.totalOrdersCount}`, accent: 'text-[#112218]' },
                  { label: 'Total Sales', val: formatPKR(wallet.totalSales), accent: 'text-[#0E4D2D]' },
                  { label: 'New Orders', val: `${newOrdersCount}`, accent: 'text-[#2563EB]' },
                  { label: 'Processing', val: `${processingCount}`, accent: 'text-[#D97706]' },
                  { label: 'Delivered', val: `${deliveredCount}`, accent: 'text-[#0E4D2D]' },
                  { label: 'Total Earnings', val: formatPKR(wallet.totalSales - wallet.platformCommission), accent: 'text-[#0E4D2D]' },
                  { label: 'Commission', val: formatPKR(wallet.platformCommission), accent: 'text-[#E11D48]' },
                  { label: 'Available Balance', val: formatPKR(wallet.availableBalance), accent: 'text-[#0E4D2D]' },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white border border-[#E2E8E4] rounded-2xl p-4">
                    <p className="text-[11px] text-[#55665C] font-medium">{kpi.label}</p>
                    <p className={`text-lg sm:text-xl font-bold tabular-nums mt-1 ${kpi.accent}`}>
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-5">
                  <h2 className="text-sm font-bold text-[#112218] mb-4">Sales Overview</h2>
                  <div className="flex items-end gap-3 h-44 pt-4">
                    {revenueHistory.map((pt) => {
                      const pct = Math.max(15, Math.round((pt.revenue / maxRev) * 100));
                      return (
                        <div key={pt.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                          <div
                            className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-[#0E4D2D] to-[#1B7B49]"
                            style={{ height: `${pct}%` }}
                          />
                          <span className="text-[11px] text-[#55665C]">{pt.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#112218]">Recent Seller Sub-Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-[#0E4D2D] hover:underline cursor-pointer"
                    >
                      Manage
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E8E4] text-xs">
                    {sellerOrders.length === 0 ? (
                      <p className="py-6 text-[#55665C] text-center">No sub-orders yet.</p>
                    ) : (
                      sellerOrders.slice(0, 5).map((so) => (
                        <div key={so.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-[#112218]">
                              {so.parentOrderId} · {so.subOrderNumber}
                            </p>
                            <p className="text-[11px] text-[#55665C]">
                              {so.customerName} ({so.city})
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-[#0E4D2D] tabular-nums">
                              {formatPKR(so.sellerEarning)}
                            </p>
                            <p className="text-[10px] text-[#55665C]">{so.status}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB: PRODUCTS (With Upload & Approval Flow) */}
          {activeTab === 'products' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#112218]">
                    Seller Catalog &amp; Approval Status
                  </h2>
                  <p className="text-xs text-[#55665C]">
                    Flow: 1. Upload Product → 2. Pending Approval → 3. Admin Review → 4. Live on Website
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewProduct}
                  className="px-4 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                >
                  + Upload Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 pr-3 text-right">Price</th>
                      <th className="py-2.5 pr-3 text-right">Stock</th>
                      <th className="py-2.5 pr-3">Approval Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {sellerProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-8 rounded bg-[#F6F8F7] overflow-hidden shrink-0">
                              <ImageWithFallback src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="font-semibold text-[#112218]">{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-[#55665C]">{p.category}</td>
                        <td className="py-3 pr-3 text-right font-bold tabular-nums">
                          {formatPKR(p.price)}
                        </td>
                        <td className="py-3 pr-3 text-right tabular-nums">{p.stock}</td>
                        <td className="py-3 pr-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              p.approvalStatus === 'Approved'
                                ? 'bg-emerald-50 text-[#0E4D2D] border-emerald-200'
                                : p.approvalStatus === 'Pending Approval'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {p.approvalStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="p-1.5 hover:text-[#0E4D2D] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: ORDERS (SELLER SUB-ORDERS ONLY) */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#112218]">My Seller Sub-Orders</h2>
                <p className="text-xs text-[#55665C]">
                  Manage dispatch status, courier selection &amp; tracking numbers for your shop orders.
                </p>
              </div>
              <div className="space-y-3">
                {sellerOrders.map((so) => (
                  <div
                    key={so.id}
                    className="p-4 border border-[#E2E8E4] rounded-xl bg-[#F6F8F7]/50 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular font-bold text-[#112218]">
                          {so.parentOrderId} · {so.subOrderNumber}
                        </span>
                        <span className="text-[#55665C] ml-2">
                          {so.customerName} ({so.city}) · {so.customerPhone}
                        </span>
                      </div>
                      <div className="font-bold text-[#0E4D2D] tabular-nums">
                        Net Earning: {formatPKR(so.sellerEarning)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={so.status}
                        onChange={(e) =>
                          updateSubOrder(so.id, { status: e.target.value as OrderStatus })
                        }
                        className="px-3 py-1.5 bg-white border border-[#E2E8E4] rounded-lg font-semibold"
                      >
                        {SUB_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <select
                        value={so.courier}
                        onChange={(e) =>
                          updateSubOrder(so.id, { courier: e.target.value as CourierName })
                        }
                        className="px-3 py-1.5 bg-white border border-[#E2E8E4] rounded-lg font-semibold"
                      >
                        {COURIER_PARTNERS.map((cp) => (
                          <option key={cp.name} value={cp.name}>
                            Courier: {cp.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        defaultValue={so.trackingNumber}
                        onBlur={(e) => updateSubOrder(so.id, { trackingNumber: e.target.value })}
                        placeholder="Tracking Number"
                        className="px-3 py-1.5 bg-white border border-[#E2E8E4] rounded-lg font-mono-tabular"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#112218]">Stock &amp; Inventory Control</h2>
              <div className="divide-y divide-[#E2E8E4] text-xs">
                {sellerProducts.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-[#112218]">{p.name}</p>
                      <p className="text-[11px] text-[#55665C]">SKU: {p.sku}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={p.stock}
                        onChange={(e) => updateProduct(p.id, { stock: Math.max(0, Number(e.target.value)) })}
                        className="w-20 px-2.5 py-1.5 border border-[#E2E8E4] rounded-lg text-center tabular-nums font-bold"
                      />
                      <span className="text-[#55665C]">units</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: COMMISSION & SALES REPORTS */}
          {(activeTab === 'commission' || activeTab === 'reports') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3 text-xs">
                <h2 className="text-base font-bold text-[#112218]">Commission Structure</h2>
                <p className="text-[#55665C]">
                  Your current shop rate: <strong className="text-[#0E4D2D]">{seller.commissionRate}%</strong>{' '}
                  per completed sale.
                </p>
                <div className="p-4 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] space-y-2">
                  <div className="flex justify-between">
                    <span>Example Selling Price</span>
                    <span className="font-bold">PKR 5,000</span>
                  </div>
                  <div className="flex justify-between text-rose-700">
                    <span>Platform Commission ({seller.commissionRate}%)</span>
                    <span className="font-bold">
                      − {formatPKR(Math.round((5000 * seller.commissionRate) / 100))}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E2E8E4] text-[#0E4D2D] font-bold">
                    <span>Your Net Seller Earnings</span>
                    <span>{formatPKR(5000 - Math.round((5000 * seller.commissionRate) / 100))}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3 text-xs">
                <h2 className="text-base font-bold text-[#112218]">Sales Performance</h2>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Gross Sales</span>
                    <span className="font-bold tabular-nums">{formatPKR(wallet.totalSales)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Platform Commission Paid</span>
                    <span className="font-bold tabular-nums text-rose-700">
                      {formatPKR(wallet.platformCommission)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Net Seller Earnings</span>
                    <span className="font-bold tabular-nums text-[#0E4D2D]">
                      {formatPKR(wallet.totalSales - wallet.platformCommission)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: WALLET & PAYOUTS */}
          {(activeTab === 'wallet' || activeTab === 'payouts') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3 text-xs">
                <h2 className="text-base font-bold text-[#112218]">Seller Wallet Overview</h2>
                <div className="space-y-2.5 pt-1">
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Total Sales</span>
                    <span className="font-bold tabular-nums">{formatPKR(wallet.totalSales)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Platform Commission</span>
                    <span className="font-bold tabular-nums text-rose-700">
                      − {formatPKR(wallet.platformCommission)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Refunds / Adjustments</span>
                    <span className="font-bold tabular-nums text-rose-700">
                      − {formatPKR(wallet.refundsAdjustments)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55665C]">Released Payouts</span>
                    <span className="font-bold tabular-nums">
                      − {formatPKR(wallet.releasedPayouts)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E2E8E4] text-base font-bold text-[#0E4D2D]">
                    <span>Available Balance</span>
                    <span className="tabular-nums">{formatPKR(wallet.availableBalance)}</span>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Math.min(wallet.availableBalance, Math.max(0, Number(payoutAmt) || 0));
                    if (amt <= 0) return;
                    requestPayout(seller.id, amt, payoutMethod, seller.payoutAccount);
                    setPayoutAmt('');
                  }}
                  className="pt-4 border-t border-[#E2E8E4] space-y-2.5"
                >
                  <p className="font-bold text-[#112218]">Request Payout Withdrawal</p>
                  <input
                    type="number"
                    required
                    min={500}
                    max={wallet.availableBalance}
                    value={payoutAmt}
                    onChange={(e) => setPayoutAmt(e.target.value)}
                    placeholder={`Amount (max PKR ${wallet.availableBalance.toLocaleString()})`}
                    className="w-full px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                  <select
                    value={payoutMethod}
                    onChange={(e) => setPayoutMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  >
                    <option>Bank Transfer (IBAN)</option>
                    <option>Raast Instant Transfer</option>
                    <option>JazzCash / Easypaisa Merchant</option>
                  </select>
                  <button
                    type="submit"
                    disabled={wallet.availableBalance <= 0}
                    className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full hover:bg-[#09361F] disabled:opacity-40 cursor-pointer"
                  >
                    Request Payout
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
                <h2 className="text-base font-bold text-[#112218]">Payout Requests &amp; History</h2>
                <div className="divide-y divide-[#E2E8E4] text-xs">
                  {sellerPayouts.length === 0 ? (
                    <p className="py-6 text-[#55665C]">No payout requests submitted yet.</p>
                  ) : (
                    sellerPayouts.map((pay) => (
                      <div key={pay.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-[#112218]">
                            {pay.id} · {pay.method}
                          </p>
                          <p className="text-[11px] text-[#55665C]">
                            Requested {pay.requestedAt} · {pay.accountDetails}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#0E4D2D] tabular-nums">
                            {formatPKR(pay.amount)}
                          </p>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E4]">
                            {pay.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: MY SHOP / SETTINGS */}
          {(activeTab === 'my-shop' || activeTab === 'settings') && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSellerProfile(seller.id, shopForm);
              }}
              className="bg-white border border-[#E2E8E4] rounded-2xl p-6 max-w-2xl space-y-3 text-xs"
            >
              <h2 className="text-base font-bold text-[#112218]">
                Shop Storefront &amp; Payout Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={shopForm.shopName}
                  onChange={(e) => setShopForm({ ...shopForm, shopName: e.target.value })}
                  placeholder="Shop Name"
                  className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="text"
                  value={shopForm.ownerName}
                  onChange={(e) => setShopForm({ ...shopForm, ownerName: e.target.value })}
                  placeholder="Owner Name"
                  className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={shopForm.tagline}
                  onChange={(e) => setShopForm({ ...shopForm, tagline: e.target.value })}
                  placeholder="Tagline"
                  className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="text"
                  value={shopForm.city}
                  onChange={(e) => setShopForm({ ...shopForm, city: e.target.value })}
                  placeholder="Dispatch City"
                  className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
              </div>
              <input
                type="text"
                value={shopForm.payoutAccount}
                onChange={(e) => setShopForm({ ...shopForm, payoutAccount: e.target.value })}
                placeholder="Bank IBAN / Raast Account"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <textarea
                rows={3}
                value={shopForm.about}
                onChange={(e) => setShopForm({ ...shopForm, about: e.target.value })}
                placeholder="Shop About Description"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0E4D2D] text-white font-semibold rounded-full cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#F2B705]" />
                Save Shop Profile
              </button>
            </form>
          )}

          {/* TAB: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-[#112218]">Customer Product Ratings</h2>
              <div className="divide-y divide-[#E2E8E4] text-xs">
                {sellerProducts.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between">
                    <span className="font-semibold text-[#112218]">{p.name}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#0E4D2D]">
                      <Star className="w-3.5 h-3.5 fill-[#F2B705] text-[#F2B705]" />
                      {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SELLER SUPPORT TICKETS */}
          {activeTab === 'support' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!tktSub.trim() || !tktMsg.trim()) return;
                  createTicket({
                    subject: tktSub,
                    category: 'General Inquiries',
                    requesterName: seller.shopName,
                    requesterPhone: seller.phone,
                    requesterEmail: seller.email,
                    requesterRole: 'Seller',
                    message: tktMsg,
                  });
                  setTktSub('');
                  setTktMsg('');
                }}
                className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3 text-xs h-fit"
              >
                <h2 className="text-base font-bold text-[#112218]">Contact Admin Support</h2>
                <input
                  type="text"
                  required
                  value={tktSub}
                  onChange={(e) => setTktSub(e.target.value)}
                  placeholder="Ticket Subject *"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <textarea
                  rows={3}
                  required
                  value={tktMsg}
                  onChange={(e) => setTktMsg(e.target.value)}
                  placeholder="Write message to Super Admin / Compliance..."
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0E4D2D] text-white font-semibold rounded-full cursor-pointer"
                >
                  Open Seller Ticket
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3 text-xs">
                <h2 className="text-base font-bold text-[#112218]">Seller Ticket History</h2>
                {sellerTickets.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl border border-[#E2E8E4] bg-[#F6F8F7] space-y-2">
                    <div className="flex justify-between font-bold text-[#112218]">
                      <span>
                        {t.id} · {t.subject}
                      </span>
                      <span className="text-[#0E4D2D]">{t.status}</span>
                    </div>
                    {t.messages.map((m) => (
                      <p key={m.id} className="text-[#55665C]">
                        <strong className="text-[#112218]">{m.senderName}:</strong> {m.body}
                      </p>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="Reply..."
                        className="flex-1 px-3 py-1.5 bg-white border border-[#E2E8E4] rounded-full"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!replyDraft.trim()) return;
                          replyToTicket(t.id, 'Seller', seller.shopName, replyDraft);
                          setReplyDraft('');
                        }}
                        className="px-3.5 py-1.5 bg-[#0E4D2D] text-white font-semibold rounded-full cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Upload / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#112218]">
                {editingProd ? 'Edit Product' : 'Upload Product (Admin Approval Required)'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={pfName}
                onChange={(e) => setPfName(e.target.value)}
                placeholder="Product Name *"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <input
                type="text"
                value={pfSubtitle}
                onChange={(e) => setPfSubtitle(e.target.value)}
                placeholder="Subtitle / Short Key Feature"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={pfCategory}
                  onChange={(e) => setPfCategory(e.target.value)}
                  className="px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={pfImage}
                  onChange={(e) => setPfImage(e.target.value)}
                  className="px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                >
                  {IMAGE_PRESETS.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="number"
                  required
                  value={pfPrice}
                  onChange={(e) => setPfPrice(e.target.value)}
                  placeholder="Price PKR *"
                  className="px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="number"
                  value={pfCompareAt}
                  onChange={(e) => setPfCompareAt(e.target.value)}
                  placeholder="Compare PKR"
                  className="px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="number"
                  required
                  value={pfStock}
                  onChange={(e) => setPfStock(e.target.value)}
                  placeholder="Stock"
                  className="px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
              </div>
              <input
                type="text"
                value={pfVariants}
                onChange={(e) => setPfVariants(e.target.value)}
                placeholder="Variants (comma separated)"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <textarea
                rows={3}
                value={pfDesc}
                onChange={(e) => setPfDesc(e.target.value)}
                placeholder="Product Description"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full hover:bg-[#09361F] cursor-pointer"
              >
                {editingProd ? 'Save Product' : 'Submit for Admin Approval'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
