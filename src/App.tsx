import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminPanel } from './components/AdminPanel';
import { AuthAccountModal } from './components/AuthAccountModal';
import { CartDrawer } from './components/CartDrawer';
import {
  AmbientCursorGlow,
  FloatingWhatsAppButton,
  ScrollProgressBar,
} from './components/CustomEffects';
import { SellerDashboard } from './components/SellerDashboard';
import { SingleProductPage } from './components/SingleProductPage';
import { StorefrontHeader } from './components/StorefrontHeader';
import { StorefrontView } from './components/StorefrontView';
import { TrackOrderModal } from './components/TrackOrderModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreProvider, useStore } from './context/StoreContext';
import { Product, StorePage } from './types/store';

const ADMIN_SESSION_KEY = 'irmaaz_admin_authenticated';

function AppShell() {
  const { products, notification, clearNotification, settings, logoutSeller } = useStore();

  const [viewMode, setViewMode] = useState<'storefront' | 'seller' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'storefront'
  );
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [currentPage, setCurrentPage] = useState<StorePage>('home');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'customer' | 'seller' | 'register-seller'>(
    'customer'
  );

  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) ?? null
    : null;

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title =
      viewMode === 'admin'
        ? `Super Admin · ${settings.storeName}`
        : viewMode === 'seller'
        ? `Seller Dashboard · ${settings.storeName}`
        : selectedProduct && currentPage === 'product'
        ? `${selectedProduct.name} | ${settings.storeName}`
        : settings.seoTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', settings.seoDescription);
    }
  }, [
    viewMode,
    currentPage,
    selectedProduct,
    settings.storeName,
    settings.seoTitle,
    settings.seoDescription,
  ]);

  const handleNavigate = (page: StorePage, category?: string) => {
    if (category) setActiveCategory(category);
    setCurrentPage(page);
    if (page !== 'product') {
      setSelectedProductId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setCurrentPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVisitSellerShop = (sellerId: string) => {
    setViewMode('storefront');
    setSelectedSellerId(sellerId);
    setSelectedProductId(null);
    setCurrentPage('seller-shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuthModal = (
    initialTab: 'customer' | 'seller' | 'register-seller' = 'customer'
  ) => {
    setAuthInitialTab(initialTab);
    setAuthModalOpen(true);
  };

  const handleOpenSellerDashboard = () => {
    setViewMode('seller');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setViewMode('admin');
    window.location.hash = 'admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToStorefront = () => {
    setViewMode('storefront');
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminAuthenticated = () => {
    setAdminAuthenticated(true);
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const handleAdminSignOut = () => {
    setAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    handleBackToStorefront();
  };

  return (
    <div className="min-h-screen bg-white text-[#112218] relative">
      <ScrollProgressBar />
      <AmbientCursorGlow />

      {viewMode === 'admin' ? (
        adminAuthenticated ? (
          <AdminPanel
            onBackToStorefront={handleBackToStorefront}
            onSignOut={handleAdminSignOut}
          />
        ) : (
          <AdminAuthGate
            onAuthenticated={handleAdminAuthenticated}
            onBackToStorefront={handleBackToStorefront}
          />
        )
      ) : viewMode === 'seller' ? (
        <SellerDashboard
          onBackToStorefront={handleBackToStorefront}
          onVisitOwnShop={handleVisitSellerShop}
          onSignOut={() => {
            logoutSeller();
            handleBackToStorefront();
          }}
        />
      ) : (
        <>
          <StorefrontHeader
            currentPage={currentPage}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={() => handleNavigate('shop')}
            onNavigate={handleNavigate}
            onOpenCart={() => setCartOpen(true)}
            onOpenWishlist={() => setWishlistOpen(true)}
            onOpenTrackOrder={() => setTrackOrderOpen(true)}
            onOpenAuthModal={handleOpenAuthModal}
            onOpenSellerDashboard={handleOpenSellerDashboard}
          />

          {currentPage === 'product' && selectedProduct ? (
            <SingleProductPage
              product={selectedProduct}
              onBackToShop={() => handleNavigate('shop')}
              onSelectProduct={handleSelectProduct}
              onOpenCart={() => setCartOpen(true)}
              onVisitSellerShop={handleVisitSellerShop}
              onNavigateSupport={() => handleNavigate('support')}
            />
          ) : (
            <StorefrontView
              currentPage={currentPage === 'product' ? 'shop' : currentPage}
              activeCategory={activeCategory}
              selectedSellerId={selectedSellerId}
              searchQuery={searchQuery}
              onSelectCategory={setActiveCategory}
              onNavigate={handleNavigate}
              onSelectProduct={handleSelectProduct}
              onVisitSellerShop={handleVisitSellerShop}
              onOpenCart={() => setCartOpen(true)}
              onOpenTrackOrder={() => setTrackOrderOpen(true)}
              onOpenAuthModal={handleOpenAuthModal}
              onOpenAdminGate={handleOpenAdmin}
            />
          )}

          <FloatingWhatsAppButton phone={settings.phone} />
        </>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        onSelectProduct={handleSelectProduct}
      />
      <TrackOrderModal
        open={trackOrderOpen}
        onClose={() => setTrackOrderOpen(false)}
        onRequestSupport={() => handleNavigate('support')}
      />
      <AuthAccountModal
        open={authModalOpen}
        initialTab={authInitialTab}
        onClose={() => setAuthModalOpen(false)}
        onOpenSellerDashboard={handleOpenSellerDashboard}
        onNavigateSupport={() => handleNavigate('support')}
      />

      {notification && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 max-w-xs bg-[#0E4D2D] text-white border border-[#F2B705]/60 rounded-2xl px-4 py-2.5 shadow-xl flex items-center gap-2.5 text-xs"
        >
          <Check className="w-4 h-4 text-[#F2B705] shrink-0" />
          <span className="flex-1 leading-snug">{notification}</span>
          <button
            type="button"
            onClick={clearNotification}
            aria-label="Dismiss notification"
            className="p-0.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
