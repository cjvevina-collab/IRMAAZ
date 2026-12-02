import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Minus,
  PhoneCall,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';
import { Product } from '../types/store';
import { ImageWithFallback } from './BrandMark';

interface SingleProductPageProps {
  product: Product;
  onBackToShop: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
  onVisitSellerShop: (sellerId: string) => void;
  onNavigateSupport: () => void;
}

export function SingleProductPage({
  product,
  onBackToShop,
  onSelectProduct,
  onOpenCart,
  onVisitSellerShop,
  onNavigateSupport,
}: SingleProductPageProps) {
  const {
    liveProducts,
    sellers,
    settings,
    wishlist,
    addToCart,
    toggleWishlist,
    addProductReview,
  } = useStore();

  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'shipping' | 'reviews'>('overview');

  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null);

  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Lahore');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  useEffect(() => {
    const imgs = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    setActiveImage(imgs[0]);
    setSelectedVariant(product.variants[0] || 'Standard');
    setQuantity(1);
    setActiveTab('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product]);

  const sellerInfo = sellers.find((s) => s.id === product.sellerId);
  const isWishlisted = wishlist.includes(product.id);
  const savingsPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const relatedProducts = liveProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => (a.category === product.category ? -1 : b.category === product.category ? 1 : 0))
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product.id, selectedVariant, quantity);
    onOpenCart();
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addProductReview(product.id, {
      author: revName.trim(),
      city: revCity.trim() || 'Lahore',
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevName('');
    setRevComment('');
    setRevRating(5);
  };

  const whatsappUrl = `https://wa.me/923024493640?text=${encodeURIComponent(
    `Assalam-o-Alaikum IRMAAZ STORE, I want to order ${product.name} (${selectedVariant}) from ${product.sellerName} — ${formatPKR(
      product.price
    )}.`
  )}`;

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="bg-[#F6F8F7] border-b border-[#E2E8E4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#55665C]">
            <button
              type="button"
              onClick={onBackToShop}
              className="hover:text-[#0E4D2D] font-medium cursor-pointer"
            >
              Shop
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{product.category}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#112218] truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-1.5 text-[#0E4D2D] font-semibold hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Shop
          </button>
        </div>
      </div>

      {/* Main Two-Column Single Product Architecture */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Interactive Multi-Image Gallery Stage (No Lightbox) */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-3.5">
            <div
              className="relative aspect-[4/3] w-full bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl overflow-hidden cursor-crosshair"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin({ x, y });
              }}
              onMouseLeave={() => setZoomOrigin(null)}
            >
              <div
                className="w-full h-full transition-transform duration-200"
                style={
                  zoomOrigin
                    ? {
                        transform: 'scale(1.38)',
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      }
                    : undefined
                }
              >
                <ImageWithFallback
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {savingsPct > 0 && (
                <div className="absolute top-3.5 left-3.5 px-3 py-1 bg-[#F2B705] text-[#0E2417] text-xs font-bold rounded-full shadow-sm">
                  Save {savingsPct}%
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => {
                const active = activeImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-20 sm:w-24 aspect-[4/3] rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'border-[#0E4D2D] shadow-sm'
                        : 'border-[#E2E8E4] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Contiguous Purchase & Seller Module */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#55665C]">
                <span className="font-semibold text-[#0E4D2D] uppercase tracking-wider">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">SKU: {product.sku}</span>
                {product.tag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#D49B0A]">{product.tag}</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#112218] mt-1.5 leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#55665C] mt-1">{product.subtitle}</p>

              {/* Clickable Seller Storefront Attribution */}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onVisitSellerShop(product.sellerId)}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E4] hover:border-[#0E4D2D] text-xs font-semibold text-[#0E4D2D] cursor-pointer"
                >
                  <Store className="w-3.5 h-3.5 text-[#F2B705]" />
                  <span>Sold by {product.sellerName}</span>
                  {sellerInfo && (
                    <span className="text-[#55665C] font-normal">
                      · ★ {sellerInfo.rating.toFixed(1)} · Visit Shop
                    </span>
                  )}
                </button>
              </div>

              {/* Rating Row */}
              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(product.rating)
                          ? 'fill-[#F2B705] text-[#F2B705]'
                          : 'text-[#E2E8E4]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#112218] tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs text-[#0E4D2D] hover:underline cursor-pointer tabular-nums"
                >
                  {product.reviewCount} Reviews
                </button>
                <span className="text-xs text-[#55665C] tabular-nums">
                  · {product.soldCount}+ sold
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 sm:p-5 bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-[#0E4D2D] tabular-nums">
                    {formatPKR(product.price)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-sm text-[#55665C] line-through tabular-nums">
                      {formatPKR(product.compareAtPrice)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#55665C] mt-1">
                  Separate seller sub-order tracking · Cash on Delivery eligible
                </p>
              </div>

              <div className="text-xs font-semibold">
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-[#0E4D2D]">
                    <Check className="w-4 h-4" />
                    In Stock ({product.stock})
                  </span>
                ) : (
                  <span className="text-rose-700">Out of Stock</span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#112218]/85 leading-relaxed">{product.description}</p>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#112218] mb-2">
                  Option: <span className="text-[#0E4D2D]">{selectedVariant}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                            : 'bg-white text-[#112218] border-[#E2E8E4] hover:border-[#0E4D2D]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Primary Purchase Actions */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center border border-[#E2E8E4] rounded-full bg-white px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-10 flex items-center justify-center text-[#112218] hover:text-[#0E4D2D] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-10 flex items-center justify-center text-[#112218] hover:text-[#0E4D2D] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product.id, selectedVariant, quantity)}
                  className="flex-1 min-w-[160px] min-h-[42px] px-5 py-2.5 bg-[#0E4D2D] text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-[#09361F] disabled:opacity-45 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4 text-[#F2B705]" />
                  Add to Bag
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? 'border-[#E11D48] bg-rose-50 text-[#E11D48]'
                      : 'border-[#E2E8E4] text-[#55665C] hover:border-[#E11D48] hover:text-[#E11D48]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E11D48]' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="min-h-[42px] px-5 py-2.5 bg-[#F2B705] text-[#0E2417] text-xs sm:text-sm font-bold rounded-full hover:bg-[#DFA700] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Buy Now · {formatPKR(product.price * quantity)}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-5 py-2.5 border border-[#E2E8E4] bg-white text-[#112218] hover:border-[#0E4D2D] text-xs font-semibold rounded-full inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#0E4D2D]" />
                  WhatsApp ({settings.phone})
                </a>
              </div>
            </div>

            {/* Key Store Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-[#E2E8E4] text-[11px]">
              <div className="p-2.5 rounded-xl bg-[#F6F8F7] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#0E4D2D] shrink-0" />
                <span>TCS / Leopards / M&amp;P Dispatch</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F6F8F7] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0E4D2D] shrink-0" />
                <span>Verified Seller Protection</span>
              </div>
              <button
                type="button"
                onClick={onNavigateSupport}
                className="p-2.5 rounded-xl bg-[#F6F8F7] hover:bg-[#E8F2EC] flex items-center gap-2 text-left cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#0E4D2D] shrink-0" />
                <span>7-Day Easy Return</span>
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Tabbed Information Architecture */}
        <div className="mt-12 pt-8 border-t border-[#E2E8E4]">
          <div className="flex items-center gap-2 overflow-x-auto border-b border-[#E2E8E4] pb-3">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'specs', label: 'Specifications' },
                { id: 'shipping', label: 'Shipping & Returns' },
                { id: 'reviews', label: `Reviews (${product.reviewCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0E4D2D] text-white'
                    : 'bg-[#F6F8F7] text-[#55665C] hover:text-[#112218]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl font-bold text-[#112218]">
                    Verified Quality &amp; Packaging
                  </h2>
                  <p className="text-xs sm:text-sm text-[#55665C] leading-relaxed">
                    {product.description}
                  </p>
                  <p className="text-xs sm:text-sm text-[#55665C] leading-relaxed">
                    Dispatched directly by <strong>{product.sellerName}</strong> under IRMAAZ STORE
                    marketplace protection and buyer inspection coverage.
                  </p>
                </div>
                <div className="bg-[#F6F8F7] border border-[#E2E8E4] rounded-2xl p-5 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E4D2D]">
                    Box &amp; Buyer Protection
                  </h3>
                  <ul className="space-y-2 text-xs text-[#55665C]">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#0E4D2D]" />
                      Factory-sealed {product.name}
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#0E4D2D]" />
                      Individual Sub-Order &amp; Courier Tracking
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#0E4D2D]" />
                      7-Day Return &amp; Support Ticket Resolution
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="max-w-2xl border border-[#E2E8E4] rounded-2xl overflow-hidden">
                <table className="w-full text-xs sm:text-sm text-left">
                  <tbody className="divide-y divide-[#E2E8E4]">
                    {product.specs.map((spec, idx) => (
                      <tr key={spec.label} className={idx % 2 === 0 ? 'bg-[#F6F8F7]' : 'bg-white'}>
                        <th className="py-3 px-4 font-semibold text-[#112218] w-1/3">{spec.label}</th>
                        <td className="py-3 px-4 text-[#55665C]">{spec.value}</td>
                      </tr>
                    ))}
                    <tr className="bg-white">
                      <th className="py-3 px-4 font-semibold text-[#112218]">Seller Storefront</th>
                      <td className="py-3 px-4 text-[#0E4D2D] font-semibold">{product.sellerName}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                <div className="p-5 border border-[#E2E8E4] rounded-2xl bg-[#F6F8F7]/60">
                  <h3 className="font-bold text-[#0E4D2D]">Lahore Same-Day &amp; Pickup</h3>
                  <p className="text-[#55665C] mt-1.5 leading-relaxed">
                    Collect official store items at {settings.address} ({settings.hours}).
                  </p>
                </div>
                <div className="p-5 border border-[#E2E8E4] rounded-2xl bg-[#F6F8F7]/60">
                  <h3 className="font-bold text-[#0E4D2D]">TCS, Leopards, M&amp;P, Trax &amp; PostEx</h3>
                  <p className="text-[#55665C] mt-1.5 leading-relaxed">
                    Tracked 24–48h COD nationwide. Free shipping above{' '}
                    {formatPKR(settings.freeShippingThreshold)}.
                  </p>
                </div>
                <div className="p-5 border border-[#E2E8E4] rounded-2xl bg-[#F6F8F7]/60">
                  <h3 className="font-bold text-[#0E4D2D]">7-Day Return &amp; Refund</h3>
                  <p className="text-[#55665C] mt-1.5 leading-relaxed">
                    Submit return requests directly from our Support Desk or Account Hub.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-3">
                  {(product.reviews ?? []).length === 0 ? (
                    <div className="p-5 border border-[#E2E8E4] rounded-2xl bg-[#F6F8F7] text-xs text-[#55665C]">
                      Be the first buyer to review {product.name}.
                    </div>
                  ) : (
                    (product.reviews ?? []).map((rev) => (
                      <div key={rev.id} className="p-4 border border-[#E2E8E4] rounded-2xl bg-white">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="font-semibold text-[#112218]">
                            {rev.author} · <span className="text-[#55665C] font-normal">{rev.city}</span>
                          </div>
                          <span className="text-[11px] text-[#55665C] tabular-nums">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'fill-[#F2B705] text-[#F2B705]'
                                  : 'text-[#E2E8E4]'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-[#55665C] mt-1.5 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={handleReviewSubmit}
                  className="lg:col-span-5 p-5 border border-[#E2E8E4] rounded-2xl bg-[#F6F8F7] space-y-3 h-fit"
                >
                  <h3 className="text-sm font-bold text-[#112218]">Write a Review</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Your Name *"
                      className="px-3 py-2 text-xs bg-white border border-[#E2E8E4] rounded-lg"
                    />
                    <input
                      type="text"
                      value={revCity}
                      onChange={(e) => setRevCity(e.target.value)}
                      placeholder="City"
                      className="px-3 py-2 text-xs bg-white border border-[#E2E8E4] rounded-lg"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[#55665C]">Rating:</span>
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRevRating(r)}
                        className="cursor-pointer p-0.5"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            r <= revRating ? 'fill-[#F2B705] text-[#F2B705]' : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8E4] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 bg-[#0E4D2D] text-white text-xs font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
                  >
                    Publish Review
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-8 pt-8 border-t border-[#E2E8E4]">
          <h2 className="font-display text-2xl font-bold text-[#112218] mb-4">
            Complementary Pieces
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                className="group bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(rel)}
                  className="block w-full aspect-[4/3] bg-[#F6F8F7] overflow-hidden cursor-pointer"
                >
                  <ImageWithFallback
                    src={rel.image}
                    alt={rel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
                <div className="p-3.5">
                  <p className="text-[10px] text-[#0E4D2D] font-semibold truncate">
                    {rel.sellerName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(rel)}
                    className="text-xs sm:text-sm font-semibold text-[#112218] hover:text-[#0E4D2D] mt-0.5 text-left block w-full truncate cursor-pointer"
                  >
                    {rel.name}
                  </button>
                  <p className="text-xs sm:text-sm font-bold text-[#0E4D2D] tabular-nums mt-1.5">
                    {formatPKR(rel.price)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
