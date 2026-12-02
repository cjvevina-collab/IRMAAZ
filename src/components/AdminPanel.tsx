import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgePercent,
  BarChart3,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileBarChart2,
  FolderTree,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  Store,
  Tag,
  Trash2,
  Truck,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COURIER_PARTNERS, formatPKR, IMAGE_PRESETS } from '../data/initialStoreData';
import {
  ApprovalStatus,
  CourierName,
  Order,
  OrderStatus,
  Product,
  SellerStatus,
  StaffMember,
} from '../types/store';
import { BrandLogo, ImageWithFallback } from './BrandMark';

interface AdminPanelProps {
  onBackToStorefront: () => void;
  onSignOut: () => void;
}

type AdminTab =
  | 'dashboard'
  | 'customers'
  | 'sellers'
  | 'products'
  | 'orders'
  | 'sub-orders'
  | 'payments'
  | 'wallets-payouts'
  | 'couriers'
  | 'returns'
  | 'categories'
  | 'promos'
  | 'reports'
  | 'tickets'
  | 'staff'
  | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Packing & Shipping',
  'Courier Pickup',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function statusStyle(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-[#0E4D2D] bg-[#0E4D2D]/10 border-[#0E4D2D]/20';
    case 'Out for Delivery':
    case 'Courier Pickup':
      return 'text-sky-800 bg-sky-50 border-sky-200';
    case 'Packing & Shipping':
    case 'Processing':
      return 'text-amber-800 bg-amber-50 border-amber-200';
    case 'Pending':
      return 'text-[#55665C] bg-[#F6F8F7] border-[#E2E8E4]';
    case 'Cancelled':
      return 'text-rose-800 bg-rose-50 border-rose-200';
  }
}

export function AdminPanel({ onBackToStorefront, onSignOut }: AdminPanelProps) {
  const {
    sellers,
    products,
    categories,
    orders,
    allSubOrders,
    customers,
    promos,
    payouts,
    returns,
    tickets,
    staff,
    settings,
    revenueHistory,
    addProduct,
    updateProduct,
    deleteProduct,
    setProductApproval,
    updateOrderStatus,
    updateSubOrder,
    updateSellerStatus,
    updateSellerCommission,
    getSellerWallet,
    updatePayoutStatus,
    updateReturnStatus,
    replyToTicket,
    updateTicketStatus,
    addCategory,
    deleteCategory,
    addPromo,
    togglePromoActive,
    deletePromo,
    addStaffMember,
    toggleStaffActive,
    updateSettings,
    exportStoreBackup,
    resetAllData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [chartRange, setChartRange] = useState<'7d' | '30d'>('30d');

  // Products management
  const [prodSearch, setProdSearch] = useState('');
  const [prodApprovalFilter, setProdApprovalFilter] = useState<ApprovalStatus | 'All'>('All');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [pfName, setPfName] = useState('');
  const [pfSubtitle, setPfSubtitle] = useState('');
  const [pfSku, setPfSku] = useState('');
  const [pfCategory, setPfCategory] = useState(categories[0]?.name || 'Electronics & Gadgets');
  const [pfPrice, setPfPrice] = useState('');
  const [pfCompareAt, setPfCompareAt] = useState('');
  const [pfStock, setPfStock] = useState('12');
  const [pfFeatured, setPfFeatured] = useState(true);
  const [pfFlashSale, setPfFlashSale] = useState(false);
  const [pfImage, setPfImage] = useState(IMAGE_PRESETS[0].url);
  const [pfVariants, setPfVariants] = useState('Standard Edition');
  const [pfDesc, setPfDesc] = useState('');

  // Orders & Sub-orders
  const [orderSearch, setOrderSearch] = useState('');
  const [inspectedOrder, setInspectedOrder] = useState<Order | null>(null);

  // Customers
  const [custSearch, setCustSearch] = useState('');

  // Categories & Promos
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatColor, setNewCatColor] = useState('#0E4D2D');

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoDescInput, setPromoDescInput] = useState('');
  const [promoTypeInput, setPromoTypeInput] = useState<'percentage' | 'fixed'>('percentage');
  const [promoValInput, setPromoValInput] = useState('10');
  const [promoMinInput, setPromoMinInput] = useState('5000');

  // Support reply drafts
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});

  // Staff creation
  const [stfName, setStfName] = useState('');
  const [stfEmail, setStfEmail] = useState('');
  const [stfRole, setStfRole] = useState<StaffMember['role']>('Operations Manager');

  // Settings
  const [settingsForm, setSettingsForm] = useState(settings);

  const pendingProductsCount = products.filter((p) => p.approvalStatus === 'Pending Approval').length;
  const pendingSellersCount = sellers.filter((s) => s.status === 'Pending Verification').length;
  const pendingPayoutsCount = payouts.filter((p) => p.status === 'Pending').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = validOrders.reduce((s, o) => s + o.totalAmount, 0) + 1658200;
    const totalOrdersCount = orders.length + 1247;
    const totalCustomersCount = customers.length + 4996;
    const totalCommission = allSubOrders.reduce((s, so) => s + so.commissionAmount, 0);

    return {
      totalSales,
      totalOrdersCount,
      totalCustomersCount,
      totalCommission,
    };
  }, [orders, customers, allSubOrders]);

  const displayedChart = useMemo(
    () => (chartRange === '7d' ? revenueHistory.slice(-4) : revenueHistory),
    [chartRange, revenueHistory]
  );

  const maxRevenue = Math.max(...displayedChart.map((d) => d.revenue), 1);
  const chartW = 620;
  const chartH = 200;
  const padX = 28;
  const padY = 20;

  const chartPoints = displayedChart.map((pt, idx) => {
    const x =
      displayedChart.length === 1
        ? chartW / 2
        : padX + (idx / (displayedChart.length - 1)) * (chartW - padX * 2);
    const y = chartH - padY - (pt.revenue / maxRevenue) * (chartH - padY * 2);
    return { ...pt, x, y };
  });

  const linePath = chartPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${chartH - padY} L ${chartPoints[0].x.toFixed(1)} ${chartH - padY} Z`
      : '';

  const openCreateOfficialProduct = () => {
    setEditingProduct(null);
    setPfName('');
    setPfSubtitle('');
    setPfSku(`IRM-${Math.floor(1000 + Math.random() * 8999)}`);
    setPfCategory(categories[0]?.name || 'Electronics & Gadgets');
    setPfPrice('');
    setPfCompareAt('');
    setPfStock('12');
    setPfFeatured(true);
    setPfFlashSale(false);
    setPfImage(IMAGE_PRESETS[0].url);
    setPfVariants('Standard Edition');
    setPfDesc('');
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPfName(prod.name);
    setPfSubtitle(prod.subtitle);
    setPfSku(prod.sku);
    setPfCategory(prod.category);
    setPfPrice(String(prod.price));
    setPfCompareAt(prod.compareAtPrice ? String(prod.compareAtPrice) : '');
    setPfStock(String(prod.stock));
    setPfFeatured(prod.featured);
    setPfFlashSale(Boolean(prod.isFlashSale));
    setPfImage(prod.image);
    setPfVariants(prod.variants.join(', '));
    setPfDesc(prod.description);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(pfPrice) || 0);
    const numericCompare = Number(pfCompareAt) > numericPrice ? Number(pfCompareAt) : undefined;
    const numericStock = Math.max(0, Number(pfStock) || 0);
    const parsedVariants = pfVariants
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: pfName.trim(),
        subtitle: pfSubtitle.trim() || editingProduct.subtitle,
        sku: pfSku.trim().toUpperCase(),
        category: pfCategory,
        price: numericPrice,
        compareAtPrice: numericCompare,
        stock: numericStock,
        featured: pfFeatured,
        isFlashSale: pfFlashSale,
        image: pfImage,
        gallery: [pfImage],
        variants: parsedVariants.length ? parsedVariants : ['Standard'],
        description: pfDesc.trim() || editingProduct.description,
      });
    } else {
      addProduct(
        {
          sku: pfSku.trim().toUpperCase(),
          sellerId: 'seller-irmaaz',
          sellerName: 'IRMAAZ Official Store',
          name: pfName.trim(),
          subtitle: pfSubtitle.trim() || 'Official Flagship Edition',
          category: pfCategory,
          price: numericPrice,
          compareAtPrice: numericCompare,
          stock: numericStock,
          featured: pfFeatured,
          isFlashSale: pfFlashSale,
          isNewArrival: true,
          tag: 'Official Flagship',
          image: pfImage,
          gallery: [pfImage],
          variants: parsedVariants.length ? parsedVariants : ['Standard'],
          specs: [{ label: 'Source', value: 'IRMAAZ Official Store' }],
          description:
            pfDesc.trim() || 'Flagship merchandise dispatched directly by IRMAAZ Official Store.',
        },
        true // Admin official store releases auto-approve
      );
    }
    setProductModalOpen(false);
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" />, badge: customers.length },
    { id: 'sellers', label: 'Sellers', icon: <Store className="w-4 h-4" />, badge: pendingSellersCount || undefined },
    { id: 'products', label: 'Products & QA', icon: <Package className="w-4 h-4" />, badge: pendingProductsCount || undefined },
    { id: 'orders', label: 'Parent Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'sub-orders', label: 'Sub Orders', icon: <GitBranch className="w-4 h-4" />, badge: allSubOrders.length },
    { id: 'payments', label: 'Payments & Commission', icon: <BadgePercent className="w-4 h-4" /> },
    { id: 'wallets-payouts', label: 'Wallets & Payouts', icon: <Wallet className="w-4 h-4" />, badge: pendingPayoutsCount || undefined },
    { id: 'couriers', label: 'Couriers & Tracking', icon: <Truck className="w-4 h-4" /> },
    { id: 'returns', label: 'Returns & Refunds', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'promos', label: 'Offers & Coupons', icon: <Tag className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-4 h-4" /> },
    { id: 'tickets', label: 'Support Tickets', icon: <MessageSquare className="w-4 h-4" />, badge: openTicketsCount || undefined },
    { id: 'staff', label: 'Staff & Roles', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Backup', icon: <Settings className="w-4 h-4" /> },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#112218] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Super Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] shrink-0 bg-[#0E4D2D] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="overflow-y-auto">
          <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between bg-white">
            <BrandLogo variant="light" compact />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#112218]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-2.5 bg-[#09361F] border-b border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F2B705]">
              Super Admin Control Center
            </span>
          </div>

          <nav aria-label="Super Admin Navigation" className="p-2.5 space-y-0.5">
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
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                        active ? 'bg-[#0E4D2D] text-white' : 'bg-[#F2B705] text-[#0E2417] font-bold'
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
            Live Storefront
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white/10 text-white text-xs rounded-full hover:bg-rose-600 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Super Admin Workspace */}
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
              <span className="text-[#55665C]">Super Admin / </span>
              <span className="font-bold text-[#112218]">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCreateOfficialProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#F2B705]" />
              Add Official Product
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#E2E8E4] text-xs font-medium rounded-full hover:border-[#0E4D2D] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Store
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-8 max-w-[1340px] w-full mx-auto space-y-6">
          {/* 1. SUPER ADMIN DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
                {[
                  { label: 'Total Sales', value: formatPKR(metrics.totalSales), color: 'text-[#0E4D2D]' },
                  { label: 'Total Orders', value: metrics.totalOrdersCount.toLocaleString(), color: 'text-[#112218]' },
                  { label: 'Total Sellers', value: `${sellers.length}`, color: 'text-[#2563EB]' },
                  { label: 'Customers', value: metrics.totalCustomersCount.toLocaleString(), color: 'text-[#7C3AED]' },
                  { label: 'Pending Sellers', value: `${pendingSellersCount}`, color: 'text-[#D97706]' },
                  { label: 'Pending Payouts', value: `${pendingPayoutsCount}`, color: 'text-[#E11D48]' },
                ].map((card) => (
                  <div key={card.label} className="bg-white border border-[#E2E8E4] rounded-2xl p-4">
                    <p className="text-[11px] text-[#55665C]">{card.label}</p>
                    <p className={`text-xl font-bold tabular-nums mt-1.5 ${card.color}`}>
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white border border-[#E2E8E4] rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#112218] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#0E4D2D]" />
                        Sales Overview
                      </h2>
                      <p className="text-xs text-[#55665C]">
                        Platform-wide revenue across Official Store &amp; Independent Sellers
                      </p>
                    </div>
                    <div className="inline-flex border border-[#E2E8E4] rounded-full p-0.5 bg-[#F6F8F7]">
                      <button
                        type="button"
                        onClick={() => setChartRange('7d')}
                        className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                          chartRange === '7d' ? 'bg-[#0E4D2D] text-white' : 'text-[#55665C]'
                        }`}
                      >
                        7D
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartRange('30d')}
                        className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                          chartRange === '30d' ? 'bg-[#0E4D2D] text-white' : 'text-[#55665C]'
                        }`}
                      >
                        6M
                      </button>
                    </div>
                  </div>

                  <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-52 overflow-visible">
                    <defs>
                      <linearGradient id="adminSalesArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0E4D2D" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#0E4D2D" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    {areaPath && <path d={areaPath} fill="url(#adminSalesArea)" />}
                    {linePath && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#0E4D2D"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    )}
                    {chartPoints.map((pt, idx) => (
                      <g key={pt.label}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredPointIdx === idx ? 6 : 4}
                          fill={hoveredPointIdx === idx ? '#F2B705' : '#0E4D2D'}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPointIdx(idx)}
                          onMouseLeave={() => setHoveredPointIdx(null)}
                        />
                        <text
                          x={pt.x}
                          y={chartH - 2}
                          textAnchor="middle"
                          className="fill-[#55665C] text-[10px]"
                        >
                          {pt.label}
                        </text>
                      </g>
                    ))}
                  </svg>

                  {hoveredPointIdx !== null && chartPoints[hoveredPointIdx] && (
                    <div className="mt-2 px-3 py-1.5 bg-[#F6F8F7] rounded-xl text-xs flex justify-between">
                      <span className="font-bold">{chartPoints[hoveredPointIdx].label}</span>
                      <span className="font-bold text-[#0E4D2D]">
                        {formatPKR(chartPoints[hoveredPointIdx].revenue)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Queues Summary */}
                <div className="lg:col-span-4 bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
                  <h2 className="text-base font-bold text-[#112218]">Approval Queues</h2>
                  <div className="space-y-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveTab('sellers')}
                      className="w-full p-3 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] flex justify-between items-center hover:border-[#0E4D2D] cursor-pointer"
                    >
                      <span>Seller Verifications</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {pendingSellersCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="w-full p-3 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] flex justify-between items-center hover:border-[#0E4D2D] cursor-pointer"
                    >
                      <span>Product Approval Queue</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {pendingProductsCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('wallets-payouts')}
                      className="w-full p-3 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] flex justify-between items-center hover:border-[#0E4D2D] cursor-pointer"
                    >
                      <span>Payout Requests</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                        {pendingPayoutsCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="w-full p-3 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] flex justify-between items-center hover:border-[#0E4D2D] cursor-pointer"
                    >
                      <span>Open Support Tickets</span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold">
                        {openTicketsCount}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-bold text-[#112218]">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#0E4D2D] hover:underline cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                        <th className="py-2 pr-3">Order ID</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Sub-Orders</th>
                        <th className="py-2 pr-3 text-right">Amount</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8E4]/70">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-2.5 pr-3 font-mono-tabular font-bold">{ord.id}</td>
                          <td className="py-2.5 pr-3">
                            {ord.customerName} ({ord.city})
                          </td>
                          <td className="py-2.5 pr-3 text-[#55665C]">
                            {ord.subOrders.length} Seller Split(s)
                          </td>
                          <td className="py-2.5 pr-3 text-right font-bold tabular-nums">
                            {formatPKR(ord.totalAmount)}
                          </td>
                          <td className="py-2.5 text-right">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusStyle(
                                ord.status
                              )}`}
                            >
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* 2. SELLERS MANAGEMENT */}
          {activeTab === 'sellers' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#112218]">
                  Manage Sellers &amp; Verification
                </h2>
                <p className="text-xs text-[#55665C]">
                  Approve newly registered shops, suspend accounts, and configure per-seller commission rates.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Shop &amp; Owner</th>
                      <th className="py-2.5 pr-3">Contact</th>
                      <th className="py-2.5 pr-3">Commission %</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {sellers.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3 pr-3">
                          <p className="font-bold text-[#112218]">{s.shopName}</p>
                          <p className="text-[11px] text-[#55665C]">
                            {s.ownerName} · {s.city}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-[#55665C]">
                          {s.phone}
                          <br />
                          {s.email}
                        </td>
                        <td className="py-3 pr-3">
                          {s.isOfficial ? (
                            <span className="font-bold text-[#0E4D2D]">0% (Official)</span>
                          ) : (
                            <input
                              type="number"
                              min={0}
                              max={40}
                              value={s.commissionRate}
                              onChange={(e) => updateSellerCommission(s.id, Number(e.target.value))}
                              className="w-16 px-2 py-1 border border-[#E2E8E4] rounded-lg text-center font-bold tabular-nums"
                            />
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              s.status === 'Approved'
                                ? 'bg-emerald-50 text-[#0E4D2D] border-emerald-200'
                                : s.status === 'Pending Verification'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-1.5">
                          {!s.isOfficial && (
                            <select
                              value={s.status}
                              onChange={(e) => updateSellerStatus(s.id, e.target.value as SellerStatus)}
                              className="px-2.5 py-1 border border-[#E2E8E4] rounded-full text-[11px] font-semibold"
                            >
                              <option value="Approved">Approved</option>
                              <option value="Pending Verification">Pending Verification</option>
                              <option value="Suspended">Suspended</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. PRODUCTS & APPROVAL QUEUE */}
          {activeTab === 'products' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#112218]">
                    Product Approval &amp; Catalog Inventory
                  </h2>
                  <p className="text-xs text-[#55665C]">
                    Review seller uploads ({pendingProductsCount} pending) or manage live items.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={prodSearch}
                      onChange={(e) => setProdSearch(e.target.value)}
                      placeholder="Search product / SKU..."
                      className="pl-8 pr-3 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                    />
                  </div>
                  <select
                    value={prodApprovalFilter}
                    onChange={(e) => setProdApprovalFilter(e.target.value as ApprovalStatus | 'All')}
                    className="px-3 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending Approval">Pending Approval ({pendingProductsCount})</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Product</th>
                      <th className="py-2.5 pr-3">Seller</th>
                      <th className="py-2.5 pr-3 text-right">Price</th>
                      <th className="py-2.5 pr-3 text-right">Stock</th>
                      <th className="py-2.5 pr-3">Approval</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {products
                      .filter(
                        (p) =>
                          (prodApprovalFilter === 'All' || p.approvalStatus === prodApprovalFilter) &&
                          (!prodSearch.trim() ||
                            p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
                            p.sku.toLowerCase().includes(prodSearch.toLowerCase()))
                      )
                      .map((prod) => (
                        <tr key={prod.id}>
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-8 rounded bg-[#F6F8F7] overflow-hidden shrink-0">
                                <ImageWithFallback src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <p className="font-bold text-[#112218]">{prod.name}</p>
                                <p className="text-[10px] text-[#55665C]">{prod.sku} · {prod.category}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-3 font-medium text-[#0E4D2D]">{prod.sellerName}</td>
                          <td className="py-3 pr-3 text-right font-bold tabular-nums">
                            {formatPKR(prod.price)}
                          </td>
                          <td className="py-3 pr-3 text-right tabular-nums">{prod.stock}</td>
                          <td className="py-3 pr-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                prod.approvalStatus === 'Approved'
                                  ? 'bg-emerald-50 text-[#0E4D2D] border-emerald-200'
                                  : prod.approvalStatus === 'Pending Approval'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {prod.approvalStatus}
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {prod.approvalStatus !== 'Approved' && (
                              <button
                                type="button"
                                onClick={() => setProductApproval(prod.id, 'Approved')}
                                title="Approve Product"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#0E4D2D] text-white text-[10px] font-bold rounded-full mr-1 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                Approve
                              </button>
                            )}
                            {prod.approvalStatus === 'Pending Approval' && (
                              <button
                                type="button"
                                onClick={() => setProductApproval(prod.id, 'Rejected')}
                                title="Reject Product"
                                className="inline-flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold rounded-full mr-1 cursor-pointer"
                              >
                                <XCircle className="w-3 h-3" />
                                Reject
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditProduct(prod)}
                              className="p-1.5 text-[#112218] hover:text-[#0E4D2D] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProduct(prod.id)}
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

          {/* 4. PARENT ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#112218]">Parent Orders</h2>
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order ID or Customer..."
                  className="px-3.5 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Order ID</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Sub-Orders</th>
                      <th className="py-2.5 pr-3 text-right">Total</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {orders
                      .filter(
                        (o) =>
                          !orderSearch.trim() ||
                          o.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.customerName.toLowerCase().includes(orderSearch.toLowerCase())
                      )
                      .map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 pr-3 font-mono-tabular font-bold">{ord.id}</td>
                          <td className="py-3 pr-3">
                            {ord.customerName} · {ord.city}
                          </td>
                          <td className="py-3 pr-3 text-[#55665C]">
                            {ord.subOrders.map((so) => so.sellerName).join(', ')}
                          </td>
                          <td className="py-3 pr-3 text-right font-bold tabular-nums">
                            {formatPKR(ord.totalAmount)}
                          </td>
                          <td className="py-3 pr-3">
                            <select
                              value={ord.status}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusStyle(
                                ord.status
                              )}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setInspectedOrder(ord)}
                              className="px-3 py-1 rounded-full border border-[#E2E8E4] hover:border-[#0E4D2D] text-[11px] font-semibold cursor-pointer"
                            >
                              Sub-Orders
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. SELLER SUB-ORDERS & 6. COURIERS & TRACKING */}
          {(activeTab === 'sub-orders' || activeTab === 'couriers') && (
            <div className="space-y-6">
              {activeTab === 'couriers' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {COURIER_PARTNERS.map((cp) => (
                    <div key={cp.name} className="bg-white border border-[#E2E8E4] rounded-2xl p-4">
                      <p className="text-sm font-bold text-[#0E4D2D]">{cp.name}</p>
                      <p className="text-[11px] font-semibold text-[#112218] mt-1">{cp.sla}</p>
                      <p className="text-[10px] text-[#55665C]">{cp.coverage}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-[#112218]">
                    {activeTab === 'couriers'
                      ? 'Courier Booking, Tracking Entry & Delivery Updates'
                      : 'All Seller-Wise Sub-Orders'}
                  </h2>
                  <p className="text-xs text-[#55665C]">
                    Assign TCS / Leopards / M&amp;P / Trax / PostEx / Pak Post, enter tracking numbers,
                    and update fulfillment statuses.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                        <th className="py-2.5 pr-3">Sub-Order</th>
                        <th className="py-2.5 pr-3">Seller</th>
                        <th className="py-2.5 pr-3">Customer</th>
                        <th className="py-2.5 pr-3">Courier</th>
                        <th className="py-2.5 pr-3">Tracking #</th>
                        <th className="py-2.5 pr-3 text-right">Subtotal</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8E4]">
                      {allSubOrders.map((so) => (
                        <tr key={so.id}>
                          <td className="py-3 pr-3 font-mono-tabular font-bold">
                            {so.parentOrderId}
                            <br />
                            <span className="text-[10px] text-[#55665C] font-normal">
                              {so.subOrderNumber}
                            </span>
                          </td>
                          <td className="py-3 pr-3 font-semibold text-[#0E4D2D]">{so.sellerName}</td>
                          <td className="py-3 pr-3">
                            {so.customerName} ({so.city})
                          </td>
                          <td className="py-3 pr-3">
                            <select
                              value={so.courier}
                              onChange={(e) =>
                                updateSubOrder(so.id, { courier: e.target.value as CourierName })
                              }
                              className="px-2 py-1 bg-[#F6F8F7] border border-[#E2E8E4] rounded-lg font-semibold"
                            >
                              {COURIER_PARTNERS.map((cp) => (
                                <option key={cp.name} value={cp.name}>
                                  {cp.name}
                                </option>
                              ))}
                              <option value="Self Rider">Self Rider</option>
                            </select>
                          </td>
                          <td className="py-3 pr-3">
                            <input
                              type="text"
                              defaultValue={so.trackingNumber}
                              onBlur={(e) =>
                                updateSubOrder(so.id, { trackingNumber: e.target.value })
                              }
                              className="w-32 px-2 py-1 bg-[#F6F8F7] border border-[#E2E8E4] rounded-lg font-mono-tabular"
                            />
                          </td>
                          <td className="py-3 pr-3 text-right font-bold tabular-nums">
                            {formatPKR(so.subtotal)}
                          </td>
                          <td className="py-3">
                            <select
                              value={so.status}
                              onChange={(e) =>
                                updateSubOrder(so.id, { status: e.target.value as OrderStatus })
                              }
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusStyle(
                                so.status
                              )}`}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 7. PAYMENTS & COMMISSION */}
          {activeTab === 'payments' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4 text-xs">
                <h2 className="text-lg font-bold text-[#112218]">Platform Commission Settings</h2>
                <p className="text-[#55665C]">
                  Default marketplace commission rate applied to newly registered sellers (overridable
                  per seller).
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={settings.defaultCommissionRate}
                    onChange={(e) =>
                      updateSettings({ defaultCommissionRate: Math.max(0, Math.min(40, Number(e.target.value))) })
                    }
                    className="w-24 px-3 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl font-bold text-sm text-center"
                  />
                  <span className="font-bold text-[#0E4D2D]">% Default Commission</span>
                </div>

                <div className="p-4 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] space-y-2">
                  <p className="font-bold text-[#112218]">Live Commission Formula</p>
                  <div className="flex justify-between">
                    <span>Product Selling Price</span>
                    <span className="font-bold">Rs. 5,000</span>
                  </div>
                  <div className="flex justify-between text-[#0E4D2D]">
                    <span>Platform Commission ({settings.defaultCommissionRate}%)</span>
                    <span className="font-bold">
                      Rs. {Math.round((5000 * settings.defaultCommissionRate) / 100)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E2E8E4] font-bold">
                    <span>Seller Earnings</span>
                    <span>
                      Rs. {5000 - Math.round((5000 * settings.defaultCommissionRate) / 100)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs">
                <h2 className="text-lg font-bold text-[#112218]">Sub-Order Commission Ledger</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                        <th className="py-2 pr-3">Sub-Order</th>
                        <th className="py-2 pr-3">Seller</th>
                        <th className="py-2 pr-3 text-right">Sale</th>
                        <th className="py-2 pr-3 text-right">Commission</th>
                        <th className="py-2 text-right">Seller Net</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8E4]">
                      {allSubOrders.map((so) => (
                        <tr key={so.id}>
                          <td className="py-2.5 pr-3 font-mono-tabular font-bold">{so.id}</td>
                          <td className="py-2.5 pr-3">{so.sellerName}</td>
                          <td className="py-2.5 pr-3 text-right tabular-nums">
                            {formatPKR(so.subtotal)}
                          </td>
                          <td className="py-2.5 pr-3 text-right tabular-nums text-[#E11D48] font-bold">
                            {formatPKR(so.commissionAmount)} ({so.commissionRate}%)
                          </td>
                          <td className="py-2.5 text-right tabular-nums text-[#0E4D2D] font-bold">
                            {formatPKR(so.sellerEarning)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 8. SELLER WALLETS & PAYOUTS */}
          {activeTab === 'wallets-payouts' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#112218]">Seller Wallets Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  {sellers.map((s) => {
                    const w = getSellerWallet(s.id);
                    return (
                      <div key={s.id} className="p-4 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] space-y-1.5">
                        <p className="font-bold text-sm text-[#112218] truncate">{s.shopName}</p>
                        <div className="flex justify-between text-[#55665C]">
                          <span>Total Sales</span>
                          <span className="font-semibold text-[#112218]">{formatPKR(w.totalSales)}</span>
                        </div>
                        <div className="flex justify-between text-[#55665C]">
                          <span>Commission</span>
                          <span className="text-rose-700">− {formatPKR(w.platformCommission)}</span>
                        </div>
                        <div className="flex justify-between text-[#55665C]">
                          <span>Refund Adj.</span>
                          <span className="text-rose-700">− {formatPKR(w.refundsAdjustments)}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-[#E2E8E4] font-bold text-[#0E4D2D]">
                          <span>Available</span>
                          <span>{formatPKR(w.availableBalance)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#112218]">Payout Approval &amp; Release Queue</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                        <th className="py-2.5 pr-3">Payout ID</th>
                        <th className="py-2.5 pr-3">Seller</th>
                        <th className="py-2.5 pr-3">Account</th>
                        <th className="py-2.5 pr-3 text-right">Amount</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8E4]">
                      {payouts.map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-3 pr-3 font-mono-tabular font-bold">{pay.id}</td>
                          <td className="py-3 pr-3 font-semibold">{pay.sellerName}</td>
                          <td className="py-3 pr-3 text-[#55665C]">
                            {pay.method} · {pay.accountDetails}
                          </td>
                          <td className="py-3 pr-3 text-right font-bold tabular-nums">
                            {formatPKR(pay.amount)}
                          </td>
                          <td className="py-3 pr-3 font-bold">{pay.status}</td>
                          <td className="py-3 text-right space-x-1.5">
                            {pay.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => updatePayoutStatus(pay.id, 'Released')}
                                className="px-3 py-1 bg-[#0E4D2D] text-white rounded-full text-[11px] font-bold cursor-pointer"
                              >
                                Approve &amp; Release
                              </button>
                            )}
                            {pay.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => updatePayoutStatus(pay.id, 'Rejected')}
                                className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-full text-[11px] font-bold cursor-pointer"
                              >
                                Reject
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 9. RETURNS & REFUNDS */}
          {activeTab === 'returns' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#112218]">Returns &amp; Refunds Management</h2>
                <p className="text-xs text-[#55665C]">
                  Approving a refund automatically records the adjustment on the seller’s wallet.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Return ID</th>
                      <th className="py-2.5 pr-3">Order / Sub-Order</th>
                      <th className="py-2.5 pr-3">Seller</th>
                      <th className="py-2.5 pr-3">Customer &amp; Reason</th>
                      <th className="py-2.5 pr-3 text-right">Amount</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {returns.map((ret) => (
                      <tr key={ret.id}>
                        <td className="py-3 pr-3 font-mono-tabular font-bold">{ret.id}</td>
                        <td className="py-3 pr-3">
                          {ret.orderId} · {ret.subOrderId}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-[#0E4D2D]">{ret.sellerName}</td>
                        <td className="py-3 pr-3">
                          <strong>{ret.customerName}:</strong> {ret.reason}
                        </td>
                        <td className="py-3 pr-3 text-right font-bold tabular-nums">
                          {formatPKR(ret.refundAmount)}
                        </td>
                        <td className="py-3">
                          <select
                            value={ret.status}
                            onChange={(e) =>
                              updateReturnStatus(
                                ret.id,
                                e.target.value as 'Pending' | 'Approved' | 'Refunded' | 'Rejected'
                              )
                            }
                            className="px-2.5 py-1 border border-[#E2E8E4] rounded-full text-[11px] font-semibold"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Refunded">Refunded</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 10. CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#112218]">Customer Directory</h2>
                <input
                  type="search"
                  value={custSearch}
                  onChange={(e) => setCustSearch(e.target.value)}
                  placeholder="Search customer..."
                  className="px-3.5 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-[#E2E8E4] text-[#55665C]">
                      <th className="py-2.5 pr-3">Name</th>
                      <th className="py-2.5 pr-3">Phone</th>
                      <th className="py-2.5 pr-3">Email</th>
                      <th className="py-2.5 pr-3">City</th>
                      <th className="py-2.5 pr-3 text-right">Orders</th>
                      <th className="py-2.5 text-right">Total Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {customers
                      .filter(
                        (c) =>
                          !custSearch.trim() ||
                          c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
                          c.city.toLowerCase().includes(custSearch.toLowerCase())
                      )
                      .map((c) => (
                        <tr key={c.id}>
                          <td className="py-3 pr-3 font-bold">{c.name}</td>
                          <td className="py-3 pr-3 tabular-nums">{c.phone}</td>
                          <td className="py-3 pr-3 text-[#55665C]">{c.email}</td>
                          <td className="py-3 pr-3">{c.city}</td>
                          <td className="py-3 pr-3 text-right tabular-nums">{c.ordersCount}</td>
                          <td className="py-3 text-right font-bold text-[#0E4D2D] tabular-nums">
                            {formatPKR(c.totalSpent)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 11. CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#112218]">Marketplace Departments</h2>
                <div className="divide-y divide-[#E2E8E4] text-xs">
                  {categories.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: c.accentColor }}
                        />
                        <div>
                          <p className="font-bold text-[#112218]">{c.name}</p>
                          <p className="text-[#55665C]">{c.description}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCategory(c.id)}
                        className="p-1.5 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCatName.trim()) return;
                  addCategory({
                    name: newCatName.trim(),
                    description: newCatDesc.trim() || 'Curated marketplace category',
                    accentColor: newCatColor,
                    featured: true,
                  });
                  setNewCatName('');
                  setNewCatDesc('');
                }}
                className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs h-fit"
              >
                <h3 className="text-base font-bold text-[#112218]">Add Department</h3>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Department Name"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short Description"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <div className="flex items-center gap-2">
                  <span>Accent Color:</span>
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full cursor-pointer"
                >
                  Create Department
                </button>
              </form>
            </div>
          )}

          {/* 12. OFFERS & COUPONS */}
          {activeTab === 'promos' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs">
                <h2 className="text-lg font-bold text-[#112218]">Coupons &amp; Discounts</h2>
                <div className="divide-y divide-[#E2E8E4]">
                  {promos.map((pr) => (
                    <div key={pr.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-mono-tabular font-bold text-sm text-[#0E4D2D]">{pr.code}</p>
                        <p className="text-[#55665C]">{pr.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => togglePromoActive(pr.id)}
                          className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                            pr.active ? 'bg-emerald-100 text-[#0E4D2D]' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {pr.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePromo(pr.id)}
                          className="p-1.5 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!promoCodeInput.trim()) return;
                  addPromo({
                    code: promoCodeInput,
                    description: promoDescInput || 'Marketplace discount offer',
                    type: promoTypeInput,
                    value: Number(promoValInput) || 10,
                    minOrder: Number(promoMinInput) || 0,
                    active: true,
                  });
                  setPromoCodeInput('');
                  setPromoDescInput('');
                }}
                className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs h-fit"
              >
                <h3 className="text-base font-bold text-[#112218]">Create Coupon</h3>
                <input
                  type="text"
                  required
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value)}
                  placeholder="Code (e.g. WINTER15)"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl uppercase"
                />
                <input
                  type="text"
                  value={promoDescInput}
                  onChange={(e) => setPromoDescInput(e.target.value)}
                  placeholder="Description"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={promoTypeInput}
                    onChange={(e) => setPromoTypeInput(e.target.value as 'percentage' | 'fixed')}
                    className="px-2 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  >
                    <option value="percentage">% Off</option>
                    <option value="fixed">PKR Off</option>
                  </select>
                  <input
                    type="number"
                    value={promoValInput}
                    onChange={(e) => setPromoValInput(e.target.value)}
                    placeholder="Value"
                    className="px-2.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                  <input
                    type="number"
                    value={promoMinInput}
                    onChange={(e) => setPromoMinInput(e.target.value)}
                    placeholder="Min Order"
                    className="px-2.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full cursor-pointer"
                >
                  Activate Coupon
                </button>
              </form>
            </div>
          )}

          {/* 13. SALES REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#112218]">Marketplace Sales &amp; Seller Leaderboard</h2>
                <button
                  type="button"
                  onClick={exportStoreBackup}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0E4D2D] text-white font-semibold rounded-full cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#F2B705]" />
                  Export JSON Report
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {sellers.map((s) => {
                  const w = getSellerWallet(s.id);
                  return (
                    <div key={s.id} className="p-4 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] space-y-1">
                      <p className="font-bold text-sm text-[#112218]">{s.shopName}</p>
                      <p className="text-[#55665C]">Orders: {s.totalOrdersCount.toLocaleString()}</p>
                      <p className="font-bold text-[#0E4D2D]">Gross: {formatPKR(w.totalSales)}</p>
                      <p className="text-[#E11D48]">Commission: {formatPKR(w.platformCommission)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 14. SUPPORT TICKETS */}
          {activeTab === 'tickets' && (
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#112218]">
                Support Ticket System (Customer &amp; Seller Tickets)
              </h2>
              <div className="space-y-4">
                {tickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl border border-[#E2E8E4] bg-[#F6F8F7] space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular font-bold text-[#0E4D2D]">{t.id}</span>
                        <span className="mx-2 font-bold text-[#112218]">{t.subject}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E8E4] text-[10px] font-semibold">
                          {t.category} · {t.requesterRole} ({t.requesterName})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={t.assignedTo}
                          onChange={(e) => updateTicketStatus(t.id, t.status, e.target.value)}
                          className="px-2.5 py-1 bg-white border border-[#E2E8E4] rounded-full text-[11px]"
                        >
                          {staff.map((st) => (
                            <option key={st.id} value={st.name}>
                              Assign: {st.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            updateTicketStatus(
                              t.id,
                              e.target.value as 'Open' | 'In Progress' | 'Resolved'
                            )
                          }
                          className="px-2.5 py-1 bg-white border border-[#E2E8E4] rounded-full text-[11px] font-bold"
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5 bg-white p-3 rounded-xl border border-[#E2E8E4]">
                      {t.messages.map((m) => (
                        <p key={m.id}>
                          <strong className="text-[#0E4D2D]">
                            {m.senderName} ({m.senderRole}):
                          </strong>{' '}
                          {m.body}
                        </p>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={ticketReplies[t.id] || ''}
                        onChange={(e) =>
                          setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        placeholder="Write official Admin reply..."
                        className="flex-1 px-3.5 py-2 bg-white border border-[#E2E8E4] rounded-full"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const body = ticketReplies[t.id] || '';
                          if (!body.trim()) return;
                          replyToTicket(t.id, 'Admin', 'IRMAAZ Super Admin', body);
                          setTicketReplies((prev) => ({ ...prev, [t.id]: '' }));
                        }}
                        className="px-4 py-2 bg-[#0E4D2D] text-white font-semibold rounded-full cursor-pointer"
                      >
                        Send Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 15. STAFF & ROLES */}
          {activeTab === 'staff' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs">
                <h2 className="text-lg font-bold text-[#112218]">Staff Management &amp; Permissions</h2>
                <div className="divide-y divide-[#E2E8E4]">
                  {staff.map((m) => (
                    <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-[#112218]">
                          {m.name} · <span className="text-[#0E4D2D]">{m.role}</span>
                        </p>
                        <p className="text-[#55665C]">
                          {m.email} · {m.permissions.join(', ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStaffActive(m.id)}
                        className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                          m.active ? 'bg-emerald-100 text-[#0E4D2D]' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {m.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!stfName.trim() || !stfEmail.trim()) return;
                  addStaffMember({
                    name: stfName.trim(),
                    email: stfEmail.trim(),
                    role: stfRole,
                    permissions:
                      stfRole === 'Super Admin'
                        ? ['All Modules']
                        : stfRole === 'Seller Compliance'
                        ? ['Seller Approvals', 'Product QA']
                        : stfRole === 'Operations Manager'
                        ? ['Sub Orders', 'Couriers', 'Returns']
                        : ['Support Tickets', 'Customers'],
                    active: true,
                  });
                  setStfName('');
                  setStfEmail('');
                }}
                className="lg:col-span-5 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-xs h-fit"
              >
                <h3 className="text-base font-bold text-[#112218]">Add Staff Account</h3>
                <input
                  type="text"
                  required
                  value={stfName}
                  onChange={(e) => setStfName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="email"
                  required
                  value={stfEmail}
                  onChange={(e) => setStfEmail(e.target.value)}
                  placeholder="Staff Email *"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <select
                  value={stfRole}
                  onChange={(e) => setStfRole(e.target.value as StaffMember['role'])}
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                >
                  <option value="Operations Manager">Operations Manager</option>
                  <option value="Seller Compliance">Seller Compliance</option>
                  <option value="Support Lead">Support Lead</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full cursor-pointer"
                >
                  Add Staff Member
                </button>
              </form>
            </div>
          )}

          {/* 16. SETTINGS & BACKUP */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSettings(settingsForm);
                }}
                className="lg:col-span-8 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3"
              >
                <h2 className="text-lg font-bold text-[#112218]">Website Settings &amp; SEO</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={settingsForm.storeName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    placeholder="Store Name"
                    className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                  <input
                    type="text"
                    value={settingsForm.phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                    placeholder="WhatsApp / Mobile"
                    className="px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  placeholder="Address"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <input
                  type="text"
                  value={settingsForm.seoTitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, seoTitle: e.target.value })}
                  placeholder="SEO Title"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <textarea
                  rows={2}
                  value={settingsForm.seoDescription}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, seoDescription: e.target.value })
                  }
                  placeholder="SEO Meta Description"
                  className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#F2B705]" />
                  Save Website Settings
                </button>
              </form>

              <div className="lg:col-span-4 bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4 h-fit">
                <h2 className="text-lg font-bold text-[#112218]">Backup &amp; Restore</h2>
                <p className="text-[#55665C]">
                  Export the full multi-vendor marketplace state (sellers, products, sub-orders,
                  wallets, tickets) as a JSON backup or reset demo data.
                </p>
                <button
                  type="button"
                  onClick={exportStoreBackup}
                  className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#F2B705]" />
                  Download Full Backup (.json)
                </button>
                <button
                  type="button"
                  onClick={resetAllData}
                  className="w-full py-2.5 border border-rose-200 bg-rose-50 text-rose-700 font-bold rounded-full cursor-pointer"
                >
                  Reset Marketplace Seed Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Official Product Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#112218]">
                {editingProduct ? 'Edit Product' : 'Add Official Store Product'}
              </h3>
              <button type="button" onClick={() => setProductModalOpen(false)} className="p-1 cursor-pointer">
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
                placeholder="Subtitle"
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
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pfFeatured}
                    onChange={(e) => setPfFeatured(e.target.checked)}
                    className="accent-[#0E4D2D]"
                  />
                  Featured
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pfFlashSale}
                    onChange={(e) => setPfFlashSale(e.target.checked)}
                    className="accent-[#0E4D2D]"
                  />
                  Flash Sale
                </label>
              </div>
              <textarea
                rows={3}
                value={pfDesc}
                onChange={(e) => setPfDesc(e.target.value)}
                placeholder="Description"
                className="w-full px-3.5 py-2 bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-[#0E4D2D] text-white font-bold rounded-full cursor-pointer"
              >
                {editingProduct ? 'Save Product' : 'Publish Official Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Order & Sub-Orders Modal */}
      {inspectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setInspectedOrder(null)}
        >
          <div
            className="w-full max-w-xl bg-white rounded-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#112218]">
                {inspectedOrder.id} · Seller Sub-Orders
              </h3>
              <button type="button" onClick={() => setInspectedOrder(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[#55665C]">
              {inspectedOrder.customerName} ({inspectedOrder.customerPhone}) ·{' '}
              {inspectedOrder.address}, {inspectedOrder.city}
            </p>
            <div className="space-y-2.5">
              {inspectedOrder.subOrders.map((so) => (
                <div key={so.id} className="p-3.5 rounded-xl bg-[#F6F8F7] border border-[#E2E8E4] space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>
                      {so.subOrderNumber} · {so.sellerName}
                    </span>
                    <span className="text-[#0E4D2D]">{formatPKR(so.subtotal)}</span>
                  </div>
                  <p className="text-[#55665C]">
                    {so.courier} · {so.trackingNumber} · {so.status}
                  </p>
                  <p className="text-[#55665C]">
                    Commission: {formatPKR(so.commissionAmount)} ({so.commissionRate}%) · Seller Net:{' '}
                    {formatPKR(so.sellerEarning)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
