import React, { useState } from 'react';
import {
  ChevronDown,
  Flame,
  Heart,
  LayoutGrid,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShoppingBag,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StorePage } from '../types/store';
import { BrandLogo } from './BrandMark';

interface StorefrontHeaderProps {
  currentPage: StorePage;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onNavigate: (page: StorePage, category?: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenTrackOrder: () => void;
  onOpenAuthModal: (initialTab?: 'customer' | 'seller' | 'register-seller') => void;
  onOpenSellerDashboard: () => void;
}

export function StorefrontHeader({
  currentPage,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onOpenCart,
  onOpenWishlist,
  onOpenTrackOrder,
  onOpenAuthModal,
  onOpenSellerDashboard,
}: StorefrontHeaderProps) {
  const {
    cartCount,
    wishlist,
    settings,
    categories,
    activeCustomerName,
    activeSeller,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  const handleNav = (page: StorePage, category?: string) => {
    setMobileMenuOpen(false);
    setCatMenuOpen(false);
    onNavigate(page, category);
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onSearchSubmit();
  };

  const navLinkClass = (active: boolean) =>
    `text-[12px] lg:text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
      active
        ? 'text-[#0E4D2D] font-semibold border-b-2 border-[#F2B705]'
        : 'text-[#55665C] hover:text-[#0E4D2D]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8E4] shadow-[0_2px_10px_rgba(14,77,45,0.04)]">
      {/* Slim Top Utility Bar — Hidden on mobile for clean compact header */}
      <div className="hidden sm:block bg-[#0E4D2D] text-white text-[11px]">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 truncate">
            <span className="inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
              <Phone className="w-3 h-3 text-[#F2B705]" />
              {settings.phone}
            </span>
            <span className="text-white/35">|</span>
            <span className="truncate text-white/90">{settings.email}</span>
            <span className="hidden lg:inline text-white/35">|</span>
            <span className="hidden lg:inline text-[#F2B705] font-medium">
              Free Delivery Over PKR {settings.freeShippingThreshold.toLocaleString('en-PK')}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {activeSeller ? (
              <button
                type="button"
                onClick={onOpenSellerDashboard}
                className="inline-flex items-center gap-1 text-[#F2B705] font-semibold hover:underline cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Seller Panel: {activeSeller.shopName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuthModal('register-seller')}
                className="inline-flex items-center gap-1 text-white/90 hover:text-[#F2B705] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3.5 h-3.5 text-[#F2B705]" />
                <span>Sell on IRMAAZ</span>
              </button>
            )}
            <span className="text-white/30">|</span>
            <button
              type="button"
              onClick={onOpenTrackOrder}
              className="inline-flex items-center gap-1 text-white/90 hover:text-[#F2B705] transition-colors cursor-pointer whitespace-nowrap"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Light Header Row */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Custom SVG Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="IRMAAZ STORE Home"
          className="shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0E4D2D]"
        >
          <BrandLogo variant="light" compact />
        </button>

        {/* Zone 2: Multi-Vendor Navigation Bar (No Admin Link) */}
        <nav aria-label="Main Store Navigation" className="hidden xl:flex items-center gap-4 2xl:gap-5">
          {/* All Categories Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCatMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F6F8F7] border border-[#E2E8E4] text-xs font-semibold text-[#0E4D2D] hover:border-[#0E4D2D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#F2B705]" />
              <span>All Categories</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {catMenuOpen && (
              <div
                onMouseLeave={() => setCatMenuOpen(false)}
                className="absolute left-0 top-full mt-2 w-60 bg-white border border-[#E2E8E4] rounded-2xl shadow-xl p-2 z-50"
              >
                <button
                  type="button"
                  onClick={() => handleNav('shop', 'All')}
                  className="w-full text-left px-3 py-2 text-xs font-bold text-[#0E4D2D] rounded-xl hover:bg-[#F6F8F7] cursor-pointer"
                >
                  All Marketplace Departments
                </button>
                <div className="my-1 border-t border-[#E2E8E4]" />
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleNav('shop', cat.name)}
                    className="w-full text-left px-3 py-2 text-xs font-medium text-[#112218] rounded-xl hover:bg-[#F6F8F7] hover:text-[#0E4D2D] flex items-center gap-2 cursor-pointer"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={() => handleNav('home')} className={navLinkClass(currentPage === 'home')}>
            Home
          </button>
          <button type="button" onClick={() => handleNav('shop', 'All')} className={navLinkClass(currentPage === 'shop')}>
            Shop
          </button>
          <button
            type="button"
            onClick={() => handleNav('flash-sale')}
            className={`${navLinkClass(currentPage === 'flash-sale')} inline-flex items-center gap-1`}
          >
            <Flame className="w-3.5 h-3.5 text-[#E11D48]" />
            <span>Flash Sale</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('shops')}
            className={navLinkClass(currentPage === 'shops' || currentPage === 'seller-shop')}
          >
            Shops
          </button>
          <button type="button" onClick={() => handleNav('offers')} className={navLinkClass(currentPage === 'offers')}>
            Offers
          </button>
          <button type="button" onClick={() => handleNav('about')} className={navLinkClass(currentPage === 'about')}>
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleNav('support')}
            className={navLinkClass(currentPage === 'support' || currentPage === 'contact')}
          >
            Support
          </button>
        </nav>

        {/* Zone 3: Search + Login/Register + Wishlist + Bag */}
        <div className="flex items-center gap-2 shrink-0">
          <form onSubmit={handleSearchForm} className="hidden md:flex items-center relative w-44 lg:w-52">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products..."
              aria-label="Search store products"
              className="w-full pl-3.5 pr-8 py-1.5 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full text-[#112218] focus:outline-none focus:border-[#0E4D2D] focus:bg-white transition-colors"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#0E4D2D] text-white flex items-center justify-center hover:bg-[#09361F] cursor-pointer"
            >
              <Search className="w-3 h-3" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => onOpenAuthModal(activeSeller ? 'seller' : 'customer')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E2E8E4] bg-[#F6F8F7] hover:border-[#0E4D2D] text-[11px] font-semibold text-[#112218] cursor-pointer whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#0E4D2D]" />
            <span className="max-w-[96px] truncate">
              {activeCustomerName
                ? activeCustomerName.split(' ')[0]
                : activeSeller
                ? activeSeller.shopName.split(' ')[0]
                : 'Login | Register'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlist.length} saved)`}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E2E8E4] text-[#112218] hover:border-[#0E4D2D] hover:text-[#0E4D2D] transition-colors cursor-pointer"
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E11D48] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 bg-[#0E4D2D] text-white text-[11px] sm:text-xs font-semibold rounded-full hover:bg-[#09361F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#F2B705]" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#E2E8E4] text-[#112218] hover:bg-[#F6F8F7] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#E2E8E4] bg-white px-4 py-3.5 space-y-3">
          <form onSubmit={handleSearchForm} className="flex md:hidden items-center relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-3.5 pr-9 py-2 text-xs bg-[#F6F8F7] border border-[#E2E8E4] rounded-full"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#0E4D2D] text-white flex items-center justify-center"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { label: 'Home', page: 'home' },
                { label: 'Shop All', page: 'shop' },
                { label: 'Flash Sale', page: 'flash-sale' },
                { label: 'Seller Shops', page: 'shops' },
                { label: 'Offers & Deals', page: 'offers' },
                { label: 'About Us', page: 'about' },
                { label: 'Support & Returns', page: 'support' },
                { label: 'Contact Us', page: 'contact' },
              ] as { label: string; page: StorePage }[]
            ).map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`py-2 px-3 text-left text-xs font-semibold rounded-xl border ${
                  currentPage === item.page
                    ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                    : 'bg-[#F6F8F7] text-[#112218] border-[#E2E8E4]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTrackOrder();
              }}
              className="py-2 px-3 text-left text-xs font-semibold rounded-xl border bg-[#F6F8F7] text-[#112218] border-[#E2E8E4]"
            >
              Track Order
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuthModal('customer');
              }}
              className="py-2 px-3 text-left text-xs font-semibold rounded-xl border bg-[#F2B705]/20 text-[#0E4D2D] border-[#F2B705]/50"
            >
              Login | Register
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
