import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  Gift,
  Headphones,
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  TicketCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';
import { Product, StorePage, TicketCategory } from '../types/store';
import { BrandLogo, ImageWithFallback } from './BrandMark';
import { HeroSlider } from './HeroSlider';

interface StorefrontViewProps {
  currentPage: StorePage;
  activeCategory: string;
  selectedSellerId: string | null;
  searchQuery: string;
  onSelectCategory: (cat: string) => void;
  onNavigate: (page: StorePage, category?: string) => void;
  onSelectProduct: (product: Product) => void;
  onVisitSellerShop: (sellerId: string) => void;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAuthModal: (initialTab?: 'customer' | 'seller' | 'register-seller') => void;
  onOpenAdminGate: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const MARQUEE_ITEMS = [
  { text: 'Multi-Vendor Marketplace', color: '#0E4D2D' },
  { text: 'PTA Approved Flagship Devices', color: '#2563EB' },
  { text: 'Verified Seller Shops · Lahore & Pakistan', color: '#D97706' },
  { text: 'Use Code IRMAAZ10 · 10% Off', color: '#E11D48' },
  { text: 'TCS · Leopards · M&P · Trax · PostEx', color: '#0D9488' },
  { text: '7-Day Easy Return & Support', color: '#7C3AED' },
];

const TICKET_CATEGORIES: TicketCategory[] = [
  'Order Issues',
  'Payment Issues',
  'Delivery Issues',
  'Product Complaints',
  'Return / Refund',
  'Seller Complaints',
  'General Inquiries',
];

const STORE_FAQS = [
  {
    q: 'How does Multi-Seller Checkout work?',
    a: 'Add items from IRMAAZ Official Store and verified independent sellers in one bag. After checkout, your order automatically splits into seller-wise sub-orders with separate tracking numbers.',
  },
  {
    q: 'How do independent sellers join IRMAAZ STORE?',
    a: 'Click "Register as Seller", submit your shop details, and once verified and approved by Super Admin, your individual storefront goes live.',
  },
  {
    q: 'Are electronics PTA approved & covered?',
    a: 'Yes. Flagship smartphones are PTA approved, serialized, and inspectable at Lucky Center Plaza, Jail Road, Lahore.',
  },
  {
    q: 'How do returns and refunds work?',
    a: 'Visit Support & Returns to file a 7-day return request on any sub-order or open a support ticket tracked by our team.',
  },
];

export function StorefrontView({
  currentPage,
  activeCategory,
  selectedSellerId,
  searchQuery,
  onSelectCategory,
  onNavigate,
  onSelectProduct,
  onVisitSellerShop,
  onOpenTrackOrder,
  onOpenAuthModal,
  onOpenAdminGate,
}: StorefrontViewProps) {
  const {
    liveProducts,
    sellers,
    categories,
    promos,
    tickets,
    settings,
    wishlist,
    activeCustomerName,
    activeCustomerEmail,
    addToCart,
    toggleWishlist,
    createTicket,
    replyToTicket,
    submitReturnRequest,
    notify,
  } = useStore();

  const catCarouselRef = useRef<HTMLDivElement | null>(null);
  const featCarouselRef = useRef<HTMLDivElement | null>(null);

  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [priceCap, setPriceCap] = useState<number>(400000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sellerFilter, setSellerFilter] = useState<string>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Flash Sale / New Arrivals toggle
  const [dealTab, setDealTab] = useState<'flash' | 'new'>('flash');

  // Seller Shop Tabs (matches Ali Fashion Store example in diagram)
  const [shopTab, setShopTab] = useState<'home' | 'products' | 'about' | 'reviews' | 'contact'>('home');
  const [shopMsg, setShopMsg] = useState('');

  // Support / Contact Ticket Form
  const [tktName, setTktName] = useState(activeCustomerName || '');
  const [tktPhone, setTktPhone] = useState('');
  const [tktEmail, setTktEmail] = useState(activeCustomerEmail || '');
  const [tktCategory, setTktCategory] = useState<TicketCategory>('Order Issues');
  const [tktOrderRef, setTktOrderRef] = useState('');
  const [tktSubject, setTktSubject] = useState('');
  const [tktMessage, setTktMessage] = useState('');
  const [tktSubmittedId, setTktSubmittedId] = useState<string | null>(null);
  const [activeTicketId, setActiveTicketId] = useState<string>(tickets[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  // Return / Refund Form
  const [retOrderId, setRetOrderId] = useState('#IRM10003');
  const [retSubId, setRetSubId] = useState('SUB-10003-1');
  const [retCustomer, setRetCustomer] = useState(activeCustomerName || '');
  const [retProduct, setRetProduct] = useState('');
  const [retReason, setRetReason] = useState('');

  const approvedSellers = useMemo(
    () => sellers.filter((s) => s.status === 'Approved'),
    [sellers]
  );

  const activeShop = useMemo(
    () =>
      approvedSellers.find((s) => s.id === selectedSellerId) ||
      approvedSellers.find((s) => s.id === 'seller-ali-fashion') ||
      approvedSellers[0],
    [approvedSellers, selectedSellerId]
  );

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = liveProducts.filter((p) => {
      const catMatch = activeCategory === 'All' || p.category === activeCategory;
      const sellerMatch = sellerFilter === 'All' || p.sellerId === sellerFilter;
      const priceMatch = p.price <= priceCap;
      const stockMatch = !inStockOnly || p.stock > 0;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return catMatch && sellerMatch && priceMatch && stockMatch && textMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.soldCount - a.soldCount;
    });
  }, [liveProducts, activeCategory, sellerFilter, searchQuery, sortBy, priceCap, inStockOnly]);

  const flashSaleProducts = useMemo(
    () => liveProducts.filter((p) => p.isFlashSale || (p.compareAtPrice && p.compareAtPrice > p.price)),
    [liveProducts]
  );

  const newArrivalProducts = useMemo(
    () => liveProducts.filter((p) => p.isNewArrival),
    [liveProducts]
  );

  const copyPromoCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    notify(`Copied ${code} to clipboard.`);
  };

  const handleTicketCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tktName.trim() || !tktPhone.trim() || !tktMessage.trim()) return;
    const created = createTicket({
      subject: tktSubject.trim() || `${tktCategory} Assistance`,
      category: tktCategory,
      requesterName: tktName,
      requesterPhone: tktPhone,
      requesterEmail: tktEmail || 'customer@irmaazstore.com',
      requesterRole: 'Customer',
      relatedOrderId: tktOrderRef,
      message: tktMessage,
    });
    setTktSubmittedId(created.id);
    setActiveTicketId(created.id);
    setTktSubject('');
    setTktMessage('');
    setTktOrderRef('');
  };

  const handleReturnCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!retOrderId.trim() || !retCustomer.trim() || !retReason.trim()) return;
    submitReturnRequest({
      orderId: retOrderId,
      subOrderId: retSubId,
      customerName: retCustomer,
      productName: retProduct || 'Order Item',
      reason: retReason,
    });
    setRetReason('');
    setRetProduct('');
  };

  const renderProductCard = (product: Product) => {
    const isSaved = wishlist.includes(product.id);
    const discountPct =
      product.compareAtPrice && product.compareAtPrice > product.price
        ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
        : 0;

    return (
      <article
        key={product.id}
        className="group bg-white border border-[#E2E8E4] rounded-xl sm:rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(14,77,45,0.08)]"
      >
        <div>
          <div className="relative aspect-[4/3] bg-[#F6F8F7] overflow-hidden">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="block w-full h-full cursor-pointer"
            >
              <ImageWithFallback
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </button>

            {discountPct > 0 && (
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#F2B705] text-[#0E2417] text-[10px] font-bold rounded-full">
                −{discountPct}%
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#E11D48] text-white'
                  : 'bg-white/90 text-[#55665C] hover:text-[#E11D48]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
            </button>
          </div>

          <div className="p-2.5 sm:p-3.5">
            <button
              type="button"
              onClick={() => onVisitSellerShop(product.sellerId)}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0E4D2D] hover:underline truncate max-w-full cursor-pointer"
            >
              <Store className="w-2.5 h-2.5 text-[#F2B705] shrink-0" />
              <span className="truncate">{product.sellerName}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="mt-0.5 text-left block w-full cursor-pointer"
            >
              <h3 className="text-xs sm:text-sm font-semibold text-[#112218] group-hover:text-[#0E4D2D] transition-colors line-clamp-1">
                {product.name}
              </h3>
            </button>

            <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-xs text-[#55665C]">
              <Star className="w-3 h-3 fill-[#F2B705] text-[#F2B705]" />
              <span className="font-semibold text-[#112218] tabular-nums">
                {product.rating.toFixed(1)}
              </span>
              <span className="tabular-nums">({product.reviewCount})</span>
            </div>
          </div>
        </div>

        <div className="px-2.5 pb-2.5 pt-2 sm:px-3.5 sm:pb-3.5 sm:pt-2.5 border-t border-[#E2E8E4]/70 flex items-center justify-between gap-1.5">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#0E4D2D] tabular-nums truncate">
              {formatPKR(product.price)}
            </div>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <div className="text-[10px] text-[#55665C] line-through tabular-nums truncate">
                {formatPKR(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0E4D2D] text-white text-[10px] sm:text-[11px] font-semibold rounded-full hover:bg-[#09361F] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3 h-3 text-[#F2B705]" />
            <span>Add</span>
          </button>
        </div>
      </article>
    );
  };

  const mapsQuery = encodeURIComponent('Lucky Center Plaza Qartaba Chowk Jail Road Lahore');
  const activeTicket = tickets.find((t) => t.id === activeTicketId) ?? tickets[0];

  return (
    <main className="relative z-10 bg-transparent">
      {/* ==================== HOME PAGE ==================== */}
      {currentPage === 'home' && (
        <>
          <HeroSlider
            onSelectCategory={(cat) => onNavigate('shop', cat)}
            onExploreOffers={() => onNavigate('flash-sale')}
          />

          {/* Auto-Scrolling Colorful Store Marquee */}
          <div className="marquee-wrap overflow-hidden bg-white border-b border-[#E2E8E4] py-2.5 select-none">
            <div className="animate-marquee flex items-center gap-8">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <div
                  key={`${item.text}-${idx}`}
                  className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-semibold text-[#112218] whitespace-nowrap"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shop by Category Carousel */}
          <section id="categories-section" className="py-8 sm:py-10 bg-[#F6F8F7] border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                  Shop by Category
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollRow(catCarouselRef, -1)}
                    aria-label="Scroll categories left"
                    className="w-8 h-8 rounded-full bg-white border border-[#E2E8E4] flex items-center justify-center hover:border-[#0E4D2D] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRow(catCarouselRef, 1)}
                    aria-label="Scroll categories right"
                    className="w-8 h-8 rounded-full bg-white border border-[#E2E8E4] flex items-center justify-center hover:border-[#0E4D2D] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={catCarouselRef}
                className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 scroll-smooth"
              >
                {categories.map((cat) => {
                  const count = liveProducts.filter((p) => p.category === cat.name).length;
                  const previewImg =
                    liveProducts.find((p) => p.category === cat.name)?.image ||
                    '/src/assets/images/hero_luxury_flagship_1795178988692.jpg';

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onNavigate('shop', cat.name)}
                      className="group w-40 sm:w-48 shrink-0 bg-white border border-[#E2E8E4] rounded-xl p-3 text-left hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden shrink-0 border-2"
                          style={{ borderColor: cat.accentColor }}
                        >
                          <ImageWithFallback
                            src={previewImg}
                            alt={cat.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-[#112218] group-hover:text-[#0E4D2D] line-clamp-1">
                            {cat.name}
                          </h3>
                          <p
                            className="text-[10px] font-semibold mt-0.5 tabular-nums"
                            style={{ color: cat.accentColor }}
                          >
                            {count} items
                          </p>
                        </div>
                      </div>
                      <div
                        className="mt-2.5 h-1 w-full rounded-full opacity-85"
                        style={{
                          background: `linear-gradient(90deg, ${cat.accentColor} 0%, #F2B705 100%)`,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Trending & Flash Sale Carousel */}
          <section className="py-8 sm:py-10 bg-white border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                    Flash Sale &amp; Trending
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-[#E11D48] text-[10px] font-bold">
                    <Flame className="w-3 h-3" />
                    Live Deals
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollRow(featCarouselRef, -1)}
                    aria-label="Slide products left"
                    className="w-8 h-8 rounded-full border border-[#E2E8E4] flex items-center justify-center hover:border-[#0E4D2D] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRow(featCarouselRef, 1)}
                    aria-label="Slide products right"
                    className="w-8 h-8 rounded-full border border-[#E2E8E4] flex items-center justify-center hover:border-[#0E4D2D] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('flash-sale')}
                    className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 bg-[#0E4D2D] text-white text-[11px] font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
                  >
                    View Flash Sale
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div
                ref={featCarouselRef}
                className="flex gap-3 sm:gap-5 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
              >
                {liveProducts.slice(0, 8).map((prod) => (
                  <div key={prod.id} className="w-[46%] sm:w-[240px] lg:w-[270px] shrink-0">
                    {renderProductCard(prod)}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Verified Seller Storefronts Row (Directly from Multi-Vendor Diagram) */}
          <section className="py-8 sm:py-10 bg-[#F6F8F7] border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                    Verified Seller Shops
                  </h2>
                  <p className="text-xs text-[#55665C]">
                    Shop directly from approved independent boutiques &amp; IRMAAZ Official Store
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('register-seller')}
                    className="px-3.5 py-1.5 rounded-full bg-[#F2B705] text-[#0E2417] text-[11px] font-bold hover:bg-[#DFA700] cursor-pointer"
                  >
                    Sell on IRMAAZ
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('shops')}
                    className="px-3.5 py-1.5 rounded-full bg-[#0E4D2D] text-white text-[11px] font-semibold hover:bg-[#09361F] cursor-pointer"
                  >
                    All Shops ({approvedSellers.length})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {approvedSellers.map((seller) => {
                  const prodCount = liveProducts.filter((p) => p.sellerId === seller.id).length;
                  return (
                    <div
                      key={seller.id}
                      className="bg-white border border-[#E2E8E4] rounded-2xl p-4 flex flex-col justify-between gap-3 hover:shadow-md transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-8 h-8 rounded-full bg-[#0E4D2D] text-[#F2B705] flex items-center justify-center shrink-0">
                            <Store className="w-4 h-4" />
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0E4D2D]">
                            <Star className="w-3 h-3 fill-[#F2B705] text-[#F2B705]" />
                            {seller.rating.toFixed(1)}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#112218] mt-2.5 truncate">
                          {seller.shopName}
                        </h3>
                        <p className="text-[11px] text-[#55665C] line-clamp-1 mt-0.5">
                          {seller.tagline}
                        </p>
                        <p className="text-[10px] text-[#55665C] mt-2 tabular-nums">
                          {prodCount} Products · {seller.totalOrdersCount.toLocaleString()}+ Orders · {seller.city}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onVisitSellerShop(seller.id)}
                        className="w-full py-1.5 rounded-full border border-[#0E4D2D] text-[#0E4D2D] hover:bg-[#0E4D2D] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Visit Storefront
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Dual Editorial Feature Banners */}
          <section className="py-8 bg-white border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="relative rounded-2xl overflow-hidden h-52 sm:h-60 bg-[#0E4D2D]">
                <ImageWithFallback
                  src="/src/assets/images/banner_slide_fashion_tech_1795180184856.jpg"
                  alt="Flagship Tech & Horology"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#092B19]/90 via-[#092B19]/55 to-transparent flex items-center p-6 sm:p-8">
                  <div className="text-white max-w-xs space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#F2B705]">
                      Tech &amp; Watches
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      Precision Everyday Carry
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('shop', 'Electronics & Gadgets')}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#F2B705] text-[#0E2417] text-[11px] font-bold rounded-full hover:bg-[#DFA700] cursor-pointer"
                    >
                      Shop Tech
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden h-52 sm:h-60 bg-[#4338CA]">
                <ImageWithFallback
                  src="/src/assets/images/banner_slide_home_beauty_1795180185753.jpg"
                  alt="Perfumes Beauty & Living"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#2E1035]/90 via-[#0E4D2D]/55 to-transparent flex items-center p-6 sm:p-8">
                  <div className="text-white max-w-xs space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#F2B705]">
                      Beauty &amp; Living
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                      Apothecary &amp; Home Rituals
                    </h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('shop', 'Perfumes & Beauty')}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-white text-[#112218] text-[11px] font-bold rounded-full hover:bg-[#F2B705] cursor-pointer"
                    >
                      Explore Edit
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Marketplace Products Grid (2 Columns Mobile / 4 Columns Desktop) */}
          <section className="py-10 sm:py-12 bg-[#F6F8F7] border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                  Featured Marketplace
                </h2>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {['All', ...categories.slice(0, 5).map((c) => c.name)].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-full border transition-colors whitespace-nowrap cursor-pointer ${
                        activeCategory === cat
                          ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                          : 'bg-white text-[#55665C] border-[#E2E8E4] hover:text-[#112218]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {filteredProducts.slice(0, 8).map(renderProductCard)}
              </div>

              <div className="mt-7 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('shop', 'All')}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] transition-colors cursor-pointer"
                >
                  Browse Full Catalog ({liveProducts.length})
                  <ArrowRight className="w-3.5 h-3.5 text-[#F2B705]" />
                </button>
              </div>
            </div>
          </section>

          {/* 6-Pillar Trust Bar */}
          <section className="py-8 bg-white border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { icon: <ShoppingCart className="w-4 h-4" />, title: 'Multi-Seller Cart', color: '#0E4D2D' },
                  { icon: <ShieldCheck className="w-4 h-4" />, title: 'Safe Payments', color: '#2563EB' },
                  { icon: <Truck className="w-4 h-4" />, title: '6 Courier Partners', color: '#0D9488' },
                  { icon: <Headphones className="w-4 h-4" />, title: 'Ticket Support Desk', color: '#7C3AED' },
                  { icon: <Gift className="w-4 h-4" />, title: 'Flash Sale Deals', color: '#E11D48' },
                  { icon: <TrendingUp className="w-4 h-4" />, title: 'Verified Sellers', color: '#D97706' },
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className="bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl p-3 flex items-center gap-2.5"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: pillar.color }}
                    >
                      {pillar.icon}
                    </div>
                    <span className="text-[11px] font-bold text-[#112218] leading-tight">
                      {pillar.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Client Reviews + FAQs */}
          <section className="py-10 bg-[#F6F8F7] border-b border-[#E2E8E4]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                  Buyer Reviews
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      name: 'Ayesha Malik',
                      city: 'Clifton, Karachi',
                      quote: 'Ordered bomber + sneakers together; got instant TCS & Leopards tracking for both sellers.',
                    },
                    {
                      name: 'Sara Khan',
                      city: 'F-7, Islamabad',
                      quote: 'IRMAAZ Official AirPods and Ambre Serum arrived sealed inside 24 hours.',
                    },
                  ].map((t) => (
                    <div
                      key={t.name}
                      className="p-4 bg-white border border-[#E2E8E4] rounded-xl space-y-2"
                    >
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="w-3 h-3 fill-[#F2B705] text-[#F2B705]" />
                        ))}
                      </div>
                      <p className="text-xs text-[#112218] leading-relaxed">“{t.quote}”</p>
                      <p className="text-[11px] font-semibold text-[#0E4D2D]">
                        {t.name} · <span className="text-[#55665C] font-normal">{t.city}</span>
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 sm:p-5 bg-[#0E4D2D] text-white rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#F2B705]">Join Privilege List</p>
                    <p className="text-xs text-white/85">Get 10% code IRMAAZ10 &amp; flash alerts.</p>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newsletterEmail.trim()) return;
                      notify('Subscribed to IRMAAZ STORE.');
                      setNewsletterEmail('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Email..."
                      className="w-40 px-3 py-1.5 text-xs bg-white text-[#112218] rounded-full focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full hover:bg-[#DFA700] cursor-pointer"
                    >
                      Join
                    </button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218]">
                  Marketplace FAQs
                </h2>

                <div className="divide-y divide-[#E2E8E4] border border-[#E2E8E4] rounded-2xl overflow-hidden bg-white">
                  {STORE_FAQS.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={faq.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-[#112218] hover:bg-[#F6F8F7] cursor-pointer"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#0E4D2D] shrink-0 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-3 text-xs text-[#55665C] leading-relaxed bg-[#F6F8F7]/50">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ==================== SHOP ALL PAGE ==================== */}
      {currentPage === 'shop' && (
        <section className="py-8 sm:py-12 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E2E8E4]">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#112218]">
                  {activeCategory === 'All' ? 'Marketplace Catalog' : activeCategory}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-[#55665C] tabular-nums">
                  {filteredProducts.length} items
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort catalog"
                  className="px-3.5 py-1.5 text-xs font-semibold bg-white border border-[#E2E8E4] rounded-full focus:outline-none focus:border-[#0E4D2D] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-3 bg-white border border-[#E2E8E4] rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#112218]">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0E4D2D]" />
                  <span>Filter Catalog</span>
                </div>

                <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1">
                  {['All', ...categories.map((c) => c.name)].map((catName) => (
                    <button
                      key={catName}
                      type="button"
                      onClick={() => onSelectCategory(catName)}
                      className={`text-left px-3 py-1.5 text-xs rounded-full lg:rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                        activeCategory === catName
                          ? 'bg-[#0E4D2D] text-white font-semibold'
                          : 'bg-[#F6F8F7] lg:bg-transparent text-[#55665C] hover:bg-[#F6F8F7] hover:text-[#112218]'
                      }`}
                    >
                      {catName}
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E2E8E4]">
                  <label className="block text-xs font-semibold mb-1.5">Filter by Seller Shop</label>
                  <select
                    value={sellerFilter}
                    onChange={(e) => setSellerFilter(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  >
                    <option value="All">All Verified Sellers</option>
                    {approvedSellers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shopName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-3 border-t border-[#E2E8E4]">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>Max Price</span>
                    <span className="text-[#0E4D2D] tabular-nums">{formatPKR(priceCap)}</span>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={400000}
                    step={5000}
                    value={priceCap}
                    onChange={(e) => setPriceCap(Number(e.target.value))}
                    className="w-full accent-[#0E4D2D] cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#112218] pt-3 border-t border-[#E2E8E4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#0E4D2D]"
                  />
                  In Stock Only
                </label>
              </aside>

              <div className="lg:col-span-9">
                {filteredProducts.length === 0 ? (
                  <div className="bg-white border border-[#E2E8E4] rounded-2xl p-10 text-center">
                    <p className="font-display text-2xl font-bold text-[#112218]">No products found</p>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory('All');
                        setSellerFilter('All');
                        setPriceCap(400000);
                        setInStockOnly(false);
                      }}
                      className="mt-4 px-5 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                    {filteredProducts.map(renderProductCard)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== FLASH SALE & NEW ARRIVALS PAGE ==================== */}
      {currentPage === 'flash-sale' && (
        <section className="py-8 sm:py-12 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-6">
            <div className="bg-gradient-to-r from-[#0E4D2D] via-[#126139] to-[#D97706] text-white rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#F2B705] inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  Limited Time Deals
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                  Flash Sale &amp; New Arrivals
                </h1>
              </div>

              <div className="flex items-center gap-2 bg-white/15 p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setDealTab('flash')}
                  className={`px-4 py-1.5 text-xs font-bold rounded-full cursor-pointer ${
                    dealTab === 'flash' ? 'bg-[#F2B705] text-[#0E2417]' : 'text-white'
                  }`}
                >
                  Flash Sale ({flashSaleProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setDealTab('new')}
                  className={`px-4 py-1.5 text-xs font-bold rounded-full cursor-pointer ${
                    dealTab === 'new' ? 'bg-[#F2B705] text-[#0E2417]' : 'text-white'
                  }`}
                >
                  New Arrivals ({newArrivalProducts.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {(dealTab === 'flash' ? flashSaleProducts : newArrivalProducts).map(renderProductCard)}
            </div>
          </div>
        </section>
      )}

      {/* ==================== SELLER SHOPS DIRECTORY PAGE ==================== */}
      {currentPage === 'shops' && (
        <section className="py-8 sm:py-12 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
            <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0E4D2D]">
                  IRMAAZ Multi-Vendor Shops
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#112218] mt-1">
                  Verified Seller Storefronts
                </h1>
                <p className="text-xs text-[#55665C] mt-1">
                  1. Register · 2. Admin Verification · 3. Approval &amp; Activation · 4. Start Selling
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuthModal('register-seller')}
                className="px-5 py-2.5 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full hover:bg-[#DFA700] cursor-pointer"
              >
                Open Your Seller Shop
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {approvedSellers.map((seller) => {
                const sellerItems = liveProducts.filter((p) => p.sellerId === seller.id);
                return (
                  <div
                    key={seller.id}
                    className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#0E4D2D] text-[#F2B705] flex items-center justify-center shrink-0">
                          <Store className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="text-lg font-bold text-[#112218]">{seller.shopName}</h2>
                          <p className="text-xs text-[#55665C]">{seller.tagline}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F6F8F7] text-xs font-bold text-[#0E4D2D]">
                        <Star className="w-3.5 h-3.5 fill-[#F2B705] text-[#F2B705]" />
                        {seller.rating.toFixed(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center bg-[#F6F8F7] rounded-xl p-3 text-xs">
                      <div>
                        <p className="font-bold text-[#0E4D2D] tabular-nums">{sellerItems.length}</p>
                        <p className="text-[10px] text-[#55665C]">Products</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#112218] tabular-nums">
                          {seller.totalOrdersCount.toLocaleString()}+
                        </p>
                        <p className="text-[10px] text-[#55665C]">Orders</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#112218]">{seller.city}</p>
                        <p className="text-[10px] text-[#55665C]">Hub City</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#55665C]">{seller.about.slice(0, 62)}...</span>
                      <button
                        type="button"
                        onClick={() => onVisitSellerShop(seller.id)}
                        className="px-4 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer whitespace-nowrap"
                      >
                        Visit Shop
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ==================== INDIVIDUAL SELLER SHOP STOREFRONT (e.g. ALI FASHION STORE) ==================== */}
      {currentPage === 'seller-shop' && activeShop && (
        <section className="py-8 sm:py-10 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-6">
            {/* Storefront Header Banner */}
            <div className="bg-gradient-to-r from-[#0E4D2D] to-[#17683E] text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <Store className="w-8 h-8 text-[#F2B705]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-wide">
                      {activeShop.shopName}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2B705] text-[#0E2417] text-[10px] font-bold">
                      Verified Shop
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-white/85 mt-1">{activeShop.tagline}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center bg-white/10 rounded-2xl px-5 py-3">
                <div>
                  <p className="text-lg font-bold text-[#F2B705] tabular-nums">
                    {activeShop.rating.toFixed(1)}
                  </p>
                  <p className="text-[10px] text-white/80">Rating</p>
                </div>
                <div>
                  <p className="text-lg font-bold tabular-nums">
                    {liveProducts.filter((p) => p.sellerId === activeShop.id).length}+
                  </p>
                  <p className="text-[10px] text-white/80">Products</p>
                </div>
                <div>
                  <p className="text-lg font-bold tabular-nums">
                    {activeShop.totalOrdersCount.toLocaleString()}+
                  </p>
                  <p className="text-[10px] text-white/80">Orders</p>
                </div>
              </div>
            </div>

            {/* Seller Shop Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {(
                [
                  { id: 'home', label: 'Shop Home' },
                  { id: 'products', label: 'Products' },
                  { id: 'about', label: 'About Us' },
                  { id: 'reviews', label: 'Reviews' },
                  { id: 'contact', label: 'Contact' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setShopTab(t.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full border cursor-pointer whitespace-nowrap ${
                    shopTab === t.id
                      ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                      : 'bg-white text-[#55665C] border-[#E2E8E4]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {(shopTab === 'home' || shopTab === 'products') && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {liveProducts
                  .filter((p) => p.sellerId === activeShop.id)
                  .map(renderProductCard)}
              </div>
            )}

            {shopTab === 'about' && (
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3 text-sm">
                <h2 className="font-display text-2xl font-bold text-[#112218]">
                  About {activeShop.shopName}
                </h2>
                <p className="text-xs sm:text-sm text-[#55665C] leading-relaxed">{activeShop.about}</p>
                <p className="text-xs text-[#0E4D2D] font-semibold">
                  Owner: {activeShop.ownerName} · Dispatch Hub: {activeShop.city} · Joined{' '}
                  {activeShop.joinedAt}
                </p>
              </div>
            )}

            {shopTab === 'reviews' && (
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#112218]">
                  Shop Rating ({activeShop.rating.toFixed(1)} / 5.0)
                </h2>
                <p className="text-xs text-[#55665C]">
                  Verified customer satisfaction across {activeShop.totalOrdersCount.toLocaleString()}+
                  fulfilled orders on IRMAAZ STORE.
                </p>
              </div>
            )}

            {shopTab === 'contact' && (
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 max-w-xl space-y-3">
                <h2 className="font-display text-2xl font-bold text-[#112218]">
                  Message {activeShop.shopName}
                </h2>
                <p className="text-xs text-[#55665C]">
                  Direct Seller Support · {activeShop.phone} · {activeShop.email}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!shopMsg.trim()) return;
                    createTicket({
                      subject: `Message for ${activeShop.shopName}`,
                      category: 'General Inquiries',
                      requesterName: activeCustomerName || 'Marketplace Visitor',
                      requesterPhone: settings.phone,
                      requesterEmail: activeCustomerEmail || 'buyer@irmaazstore.com',
                      requesterRole: 'Customer',
                      message: shopMsg,
                    });
                    setShopMsg('');
                  }}
                  className="space-y-2.5"
                >
                  <textarea
                    rows={3}
                    required
                    value={shopMsg}
                    onChange={(e) => setShopMsg(e.target.value)}
                    placeholder={`Ask ${activeShop.shopName} about sizing, stock, or dispatch...`}
                    className="w-full px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                  >
                    Send Inquiry to Shop
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ==================== OFFERS PAGE ==================== */}
      {currentPage === 'offers' && (
        <section className="py-10 sm:py-12 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
            <div className="bg-gradient-to-r from-[#0E4D2D] to-[#17683E] text-white rounded-2xl p-6 sm:p-9 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#F2B705]">
                  IRMAAZ Deals
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                  Active Offers &amp; Promo Codes
                </h1>
              </div>
              <Sparkles className="w-9 h-9 text-[#F2B705] shrink-0 hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {promos
                .filter((p) => p.active)
                .map((promo) => (
                  <div
                    key={promo.id}
                    className="bg-white border border-[#E2E8E4] rounded-2xl p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-[#0E4D2D]">
                          <Tag className="w-3.5 h-3.5 text-[#F2B705]" />
                          {promo.code}
                        </span>
                        <span className="text-xs font-bold text-[#E11D48]">
                          {promo.type === 'percentage'
                            ? `${promo.value}% OFF`
                            : `${formatPKR(promo.value)} OFF`}
                        </span>
                      </div>
                      <p className="text-xs text-[#55665C] mt-1.5">{promo.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyPromoCode(promo.code)}
                      className="w-full py-2 border border-[#0E4D2D] text-[#0E4D2D] hover:bg-[#0E4D2D] hover:text-white text-xs font-semibold rounded-full inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      Copy {promo.code}
                    </button>
                  </div>
                ))}
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#112218] mb-5">
                Discounted Editions
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {flashSaleProducts.map(renderProductCard)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== ABOUT US PAGE ==================== */}
      {currentPage === 'about' && (
        <section className="py-10 sm:py-14 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[#0E4D2D]">
                  About IRMAAZ STORE
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#112218] leading-tight">
                  Smart Shopping, Better Living.
                </h1>
                <p className="text-sm text-[#55665C] leading-relaxed">
                  IRMAAZ STORE unites our official flagship showroom at Lucky Center Plaza near
                  Qartaba Chowk on Jail Road, Lahore with vetted independent shops across Pakistan.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E8E4]">
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#0E4D2D] tabular-nums">5,000+</p>
                    <p className="text-[11px] text-[#55665C]">Customers</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#0E4D2D] tabular-nums">
                      {approvedSellers.length}+
                    </p>
                    <p className="text-[11px] text-[#55665C]">Verified Shops</p>
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold text-[#0E4D2D] tabular-nums">24–48h</p>
                    <p className="text-[11px] text-[#55665C]">Dispatch</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E2E8E4] aspect-[16/10]">
                <ImageWithFallback
                  src="/src/assets/images/banner_slide_flagship_1795180186779.jpg"
                  alt="IRMAAZ STORE Flagship"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  icon: <ShieldCheck className="w-5 h-5 text-[#0E4D2D]" />,
                  title: 'Verified Sellers & Admin QA',
                  desc: 'Every third-party product is inspected and approved before publishing live.',
                },
                {
                  icon: <Award className="w-5 h-5 text-[#D49B0A]" />,
                  title: 'Lahore Showroom',
                  desc: 'Inspect flagship products in person at Lucky Center Plaza, Jail Road.',
                },
                {
                  icon: <Truck className="w-5 h-5 text-[#0D9488]" />,
                  title: 'Multi-Courier Tracking',
                  desc: 'Dispatched via TCS, Leopards, M&P, Trax, PostEx & Pak Post.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-6 bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl space-y-2"
                >
                  {card.icon}
                  <h2 className="text-sm font-bold text-[#112218]">{card.title}</h2>
                  <p className="text-xs text-[#55665C]">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== SUPPORT TICKETS, RETURNS & CONTACT PAGE ==================== */}
      {(currentPage === 'support' || currentPage === 'contact') && (
        <section className="py-10 sm:py-12 bg-[#F6F8F7] min-h-[75vh]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0E4D2D]">
                  24/7 Customer Support &amp; Returns
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#112218]">
                  Support Tickets, Returns &amp; Showroom Desk
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F]"
                >
                  Lahore Directions
                </a>
                <a
                  href="https://wa.me/923024493640"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full hover:bg-[#DFA700]"
                >
                  WhatsApp ({settings.phone})
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Open Support Ticket + Active Ticket Threads */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <TicketCheck className="w-5 h-5 text-[#0E4D2D]" />
                    <h2 className="font-display text-2xl font-bold text-[#112218]">
                      Open Support Ticket
                    </h2>
                  </div>

                  {tktSubmittedId && (
                    <div className="p-3 bg-[#F6F8F7] border border-[#0E4D2D] rounded-xl flex items-center gap-2 text-xs text-[#0E4D2D] font-semibold">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Ticket {tktSubmittedId} opened and assigned to our Support Desk.</span>
                    </div>
                  )}

                  <form onSubmit={handleTicketCreate} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={tktName}
                        onChange={(e) => setTktName(e.target.value)}
                        placeholder="Full Name *"
                        className="px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                      <input
                        type="tel"
                        required
                        value={tktPhone}
                        onChange={(e) => setTktPhone(e.target.value)}
                        placeholder="Mobile / WhatsApp *"
                        className="px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={tktCategory}
                        onChange={(e) => setTktCategory(e.target.value as TicketCategory)}
                        className="px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      >
                        {TICKET_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={tktOrderRef}
                        onChange={(e) => setTktOrderRef(e.target.value)}
                        placeholder="Order ID (optional)"
                        className="px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                      <input
                        type="email"
                        value={tktEmail}
                        onChange={(e) => setTktEmail(e.target.value)}
                        placeholder="Email"
                        className="px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                    </div>
                    <input
                      type="text"
                      value={tktSubject}
                      onChange={(e) => setTktSubject(e.target.value)}
                      placeholder="Ticket Subject *"
                      className="w-full px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <textarea
                      rows={3}
                      required
                      value={tktMessage}
                      onChange={(e) => setTktMessage(e.target.value)}
                      placeholder="Describe your order, delivery, payment, or seller inquiry..."
                      className="w-full px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2 bg-[#0E4D2D] text-white text-xs font-bold rounded-full hover:bg-[#09361F] cursor-pointer"
                    >
                      Submit Support Ticket
                    </button>
                  </form>
                </div>

                {/* Live Ticket Conversation Thread */}
                <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#112218] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#0E4D2D]" />
                      Recent Ticket Threads
                    </h3>
                    <select
                      value={activeTicket?.id || ''}
                      onChange={(e) => setActiveTicketId(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                    >
                      {tickets.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.id} — {t.subject} ({t.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeTicket && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between text-[11px] text-[#55665C] pb-2 border-b border-[#E2E8E4]">
                        <span>
                          Category: <strong className="text-[#112218]">{activeTicket.category}</strong>{' '}
                          · Assigned: {activeTicket.assignedTo}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F6F8F7] font-bold text-[#0E4D2D]">
                          {activeTicket.status}
                        </span>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {activeTicket.messages.map((m) => (
                          <div
                            key={m.id}
                            className={`p-3 rounded-xl text-xs ${
                              m.senderRole === 'Admin'
                                ? 'bg-[#0E4D2D]/10 border border-[#0E4D2D]/20'
                                : 'bg-[#F6F8F7] border border-[#E2E8E4]'
                            }`}
                          >
                            <div className="flex justify-between text-[10px] font-bold text-[#0E4D2D] mb-1">
                              <span>
                                {m.senderName} ({m.senderRole})
                              </span>
                              <span className="text-[#55665C]">{m.createdAt}</span>
                            </div>
                            <p className="text-[#112218]">{m.body}</p>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!replyText.trim()) return;
                          replyToTicket(
                            activeTicket.id,
                            'Customer',
                            activeCustomerName || activeTicket.requesterName,
                            replyText
                          );
                          setReplyText('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Add reply to ticket..."
                          className="flex-1 px-3.5 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full cursor-pointer"
                        >
                          Reply
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Return / Refund Form + Showroom Info */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-5 h-5 text-[#0E4D2D]" />
                    <h2 className="font-display text-2xl font-bold text-[#112218]">
                      7-Day Return &amp; Refund Request
                    </h2>
                  </div>
                  <form onSubmit={handleReturnCreate} className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={retOrderId}
                        onChange={(e) => setRetOrderId(e.target.value)}
                        placeholder="Order ID (#IRM10003)"
                        className="px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                      <input
                        type="text"
                        required
                        value={retSubId}
                        onChange={(e) => setRetSubId(e.target.value)}
                        placeholder="Sub-Order ID (SUB-10003-1)"
                        className="px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      value={retCustomer}
                      onChange={(e) => setRetCustomer(e.target.value)}
                      placeholder="Customer Name *"
                      className="w-full px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <input
                      type="text"
                      value={retProduct}
                      onChange={(e) => setRetProduct(e.target.value)}
                      placeholder="Product Name"
                      className="w-full px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <textarea
                      rows={2}
                      required
                      value={retReason}
                      onChange={(e) => setRetReason(e.target.value)}
                      placeholder="Reason for return or size exchange *"
                      className="w-full px-3 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full hover:bg-[#DFA700] cursor-pointer"
                    >
                      Submit Return Request
                    </button>
                  </form>
                </div>

                <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3.5 text-xs">
                  <h3 className="font-display text-xl font-bold text-[#112218]">
                    Lahore Flagship Showroom
                  </h3>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0E4D2D] shrink-0 mt-0.5" />
                    <span className="text-[#55665C]">{settings.address}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#0E4D2D] shrink-0 mt-0.5" />
                    <span className="text-[#112218] font-semibold tabular-nums">
                      {settings.phone} · {settings.landline}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#0E4D2D] shrink-0 mt-0.5" />
                    <span className="text-[#55665C]">{settings.email}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#0E4D2D] shrink-0 mt-0.5" />
                    <span className="text-[#55665C]">{settings.hours}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== LIGHT THEME LUXURY FOOTER ==================== */}
      <footer className="bg-white border-t border-[#E2E8E4] text-[#112218]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 py-10">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-6 sm:gap-8 pb-8 border-b border-[#E2E8E4]">
            <div className="col-span-2 md:col-span-4 space-y-3">
              <BrandLogo variant="light" />
              <p className="text-xs text-[#55665C] leading-relaxed max-w-xs">
                Smart Shopping, Better Living — Complete Multi-Vendor Luxury Marketplace from
                Lahore, Pakistan.
              </p>
            </div>

            <div className="col-span-1 md:col-span-3 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0E4D2D]">
                Marketplace
              </h3>
              <ul className="space-y-1.5 text-xs text-[#55665C]">
                <li>
                  <button type="button" onClick={() => onNavigate('shops')} className="hover:text-[#0E4D2D] cursor-pointer">
                    Verified Shops
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('flash-sale')} className="hover:text-[#0E4D2D] cursor-pointer">
                    Flash Sale &amp; New Arrivals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('register-seller')}
                    className="hover:text-[#0E4D2D] cursor-pointer"
                  >
                    Become a Seller
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal('seller')}
                    className="hover:text-[#0E4D2D] cursor-pointer"
                  >
                    Seller Dashboard Login
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0E4D2D]">
                Customer Care
              </h3>
              <ul className="space-y-1.5 text-xs text-[#55665C]">
                <li>
                  <button type="button" onClick={onOpenTrackOrder} className="hover:text-[#0E4D2D] cursor-pointer">
                    Track Sub-Orders
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('support')} className="hover:text-[#0E4D2D] cursor-pointer">
                    Support &amp; Returns
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('offers')} className="hover:text-[#0E4D2D] cursor-pointer">
                    Promo Offers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#0E4D2D] cursor-pointer">
                    About Us
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 md:col-span-3 space-y-1.5 text-xs text-[#55665C]">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0E4D2D]">
                Lahore Showroom
              </h3>
              <p className="leading-relaxed">{settings.address}</p>
              <p className="tabular-nums font-semibold text-[#112218]">
                {settings.phone} · {settings.landline}
              </p>
              <p>{settings.email}</p>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#55665C]">
            <p>© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</p>
            <button
              type="button"
              onClick={onOpenAdminGate}
              className="text-[#55665C] hover:text-[#0E4D2D] underline underline-offset-4 cursor-pointer"
            >
              Staff Portal
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
