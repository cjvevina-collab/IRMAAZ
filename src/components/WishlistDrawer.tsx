import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../data/initialStoreData';
import { Product } from '../types/store';
import { ImageWithFallback } from './BrandMark';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({ open, onClose, onSelectProduct }: WishlistDrawerProps) {
  const { wishlist, products, toggleWishlist, addToCart } = useStore();

  if (!open) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#112218]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#E2E8E4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E8E4] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#E11D48] fill-[#E11D48]" />
            <div>
              <h2 className="font-display text-2xl font-bold text-[#112218]">Saved Wishlist</h2>
              <p className="text-xs text-[#55665C]">{savedProducts.length} curated items</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-10 h-10 rounded-full border border-[#E2E8E4] flex items-center justify-center hover:bg-[#F6F8F7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-14 h-14 rounded-full bg-[#F6F8F7] flex items-center justify-center text-[#0E4D2D] mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#112218]">
                No saved favorites yet
              </h3>
              <p className="text-xs text-[#55665C] mt-2 max-w-xs">
                Tap the heart icon on any product to save it here for later comparison or purchase.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="p-3.5 border border-[#E2E8E4] rounded-xl flex gap-3.5 bg-[#F6F8F7]/50"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="w-20 h-20 rounded-lg overflow-hidden bg-white shrink-0 cursor-pointer"
                  >
                    <ImageWithFallback
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="text-sm font-semibold text-[#112218] hover:text-[#0E4D2D] truncate block w-full text-left cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs font-semibold text-[#0E4D2D] tabular-nums mt-1">
                      {formatPKR(product.price)}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(product.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0E4D2D] text-white text-[11px] font-semibold rounded-full hover:bg-[#09361F] cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3 text-[#F2B705]" />
                        Move to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Remove from wishlist"
                        className="p-1.5 text-[#55665C] hover:text-[#E11D48] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
