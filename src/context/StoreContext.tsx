import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PAYOUTS,
  INITIAL_PRODUCTS,
  INITIAL_PROMOS,
  INITIAL_RETURNS,
  INITIAL_SELLERS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_TICKETS,
  REVENUE_HISTORY,
} from '../data/initialStoreData';
import {
  ApprovalStatus,
  CartItem,
  CategoryItem,
  CourierName,
  CustomerRecord,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PayoutRequest,
  Product,
  ProductReview,
  PromoCode,
  ReturnRequest,
  RevenuePoint,
  Seller,
  SellerStatus,
  StaffMember,
  StoreSettings,
  SubOrder,
  SupportTicket,
  TicketCategory,
} from '../types/store';

const STORAGE_KEY = 'irmaaz_mv_marketplace_v1';

interface PersistedState {
  sellers: Seller[];
  products: Product[];
  categories: CategoryItem[];
  orders: Order[];
  customers: CustomerRecord[];
  promos: PromoCode[];
  payouts: PayoutRequest[];
  returns: ReturnRequest[];
  tickets: SupportTicket[];
  staff: StaffMember[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlist: string[];
  activeCustomerName: string | null;
  activeCustomerEmail: string | null;
  activeSellerId: string | null;
}

interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
}

export interface SellerWalletSummary {
  totalSales: number;
  platformCommission: number;
  refundsAdjustments: number;
  releasedPayouts: number;
  pendingPayouts: number;
  availableBalance: number;
}

interface StoreContextValue {
  sellers: Seller[];
  products: Product[];
  liveProducts: Product[];
  categories: CategoryItem[];
  orders: Order[];
  allSubOrders: SubOrder[];
  customers: CustomerRecord[];
  promos: PromoCode[];
  payouts: PayoutRequest[];
  returns: ReturnRequest[];
  tickets: SupportTicket[];
  staff: StaffMember[];
  settings: StoreSettings;
  cart: CartItem[];
  wishlist: string[];
  revenueHistory: RevenuePoint[];
  cartCount: number;
  cartSubtotal: number;
  notification: string | null;

  activeCustomerName: string | null;
  activeCustomerEmail: string | null;
  activeSellerId: string | null;
  activeSeller: Seller | null;

  clearNotification: () => void;
  notify: (message: string) => void;

  // Auth helpers for Customer & Seller portals
  loginCustomer: (name: string, email: string) => void;
  logoutCustomer: () => void;
  loginSellerById: (sellerId: string) => void;
  logoutSeller: () => void;
  registerSeller: (payload: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    city: string;
    tagline: string;
    payoutAccount: string;
  }) => Seller;

  // Cart & Wishlist
  addToCart: (productId: string, variant?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Reviews
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;

  // Multi-seller Checkout
  placeOrder: (payload: CheckoutPayload) => Order;

  // Products (Admin & Seller)
  addProduct: (
    product: Omit<Product, 'id' | 'soldCount' | 'rating' | 'reviewCount' | 'approvalStatus'>,
    autoApprove?: boolean
  ) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  setProductApproval: (id: string, status: ApprovalStatus) => void;

  // Orders & Sub-Orders
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateSubOrder: (
    subOrderId: string,
    patch: { status?: OrderStatus; courier?: CourierName; trackingNumber?: string }
  ) => void;

  // Sellers & Wallets & Payouts
  updateSellerStatus: (sellerId: string, status: SellerStatus) => void;
  updateSellerCommission: (sellerId: string, rate: number) => void;
  updateSellerProfile: (sellerId: string, patch: Partial<Seller>) => void;
  getSellerWallet: (sellerId: string) => SellerWalletSummary;
  requestPayout: (sellerId: string, amount: number, method: string, accountDetails: string) => void;
  updatePayoutStatus: (payoutId: string, status: PayoutRequest['status']) => void;

  // Returns & Refunds
  submitReturnRequest: (payload: {
    orderId: string;
    subOrderId: string;
    customerName: string;
    productName: string;
    reason: string;
  }) => void;
  updateReturnStatus: (returnId: string, status: ReturnRequest['status']) => void;

  // Support Tickets
  createTicket: (payload: {
    subject: string;
    category: TicketCategory;
    requesterName: string;
    requesterPhone: string;
    requesterEmail: string;
    requesterRole: 'Customer' | 'Seller';
    relatedOrderId?: string;
    message: string;
  }) => SupportTicket;
  replyToTicket: (
    ticketId: string,
    senderRole: 'Customer' | 'Seller' | 'Admin',
    senderName: string,
    body: string
  ) => void;
  updateTicketStatus: (
    ticketId: string,
    status: SupportTicket['status'],
    assignedTo?: string
  ) => void;

  // Categories, Promos, Staff, Settings
  addCategory: (category: Omit<CategoryItem, 'id' | 'slug'>) => void;
  deleteCategory: (id: string) => void;
  addPromo: (promo: Omit<PromoCode, 'id' | 'usageCount'>) => void;
  togglePromoActive: (id: string) => void;
  deletePromo: (id: string) => void;
  addStaffMember: (member: Omit<StaffMember, 'id'>) => void;
  toggleStaffActive: (id: string) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  exportStoreBackup: () => void;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.products && parsed.orders && parsed.sellers && parsed.settings) {
        return {
          sellers: parsed.sellers,
          products: parsed.products,
          categories: parsed.categories ?? INITIAL_CATEGORIES,
          orders: parsed.orders,
          customers: parsed.customers ?? INITIAL_CUSTOMERS,
          promos: parsed.promos ?? INITIAL_PROMOS,
          payouts: parsed.payouts ?? INITIAL_PAYOUTS,
          returns: parsed.returns ?? INITIAL_RETURNS,
          tickets: parsed.tickets ?? INITIAL_TICKETS,
          staff: parsed.staff ?? INITIAL_STAFF,
          settings: parsed.settings,
          cart: parsed.cart ?? [],
          wishlist: parsed.wishlist ?? [],
          activeCustomerName: parsed.activeCustomerName ?? null,
          activeCustomerEmail: parsed.activeCustomerEmail ?? null,
          activeSellerId: parsed.activeSellerId ?? null,
        };
      }
    }
  } catch {
    // Fallback cleanly
  }

  return {
    sellers: INITIAL_SELLERS,
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    orders: INITIAL_ORDERS,
    customers: INITIAL_CUSTOMERS,
    promos: INITIAL_PROMOS,
    payouts: INITIAL_PAYOUTS,
    returns: INITIAL_RETURNS,
    tickets: INITIAL_TICKETS,
    staff: INITIAL_STAFF,
    settings: INITIAL_SETTINGS,
    cart: [],
    wishlist: [],
    activeCustomerName: null,
    activeCustomerEmail: null,
    activeSellerId: null,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(null), 3400);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const notify = (message: string) => setNotification(message);
  const clearNotification = () => setNotification(null);

  // Products currently live on customer storefront (Approved products from Approved sellers)
  const liveProducts = useMemo(() => {
    const approvedSellerIds = new Set(
      state.sellers.filter((s) => s.status === 'Approved').map((s) => s.id)
    );
    return state.products.filter(
      (p) => p.approvalStatus === 'Approved' && approvedSellerIds.has(p.sellerId)
    );
  }, [state.products, state.sellers]);

  const allSubOrders = useMemo(
    () => state.orders.flatMap((o) => o.subOrders ?? []),
    [state.orders]
  );

  const activeSeller = useMemo(
    () => state.sellers.find((s) => s.id === state.activeSellerId) ?? null,
    [state.sellers, state.activeSellerId]
  );

  const loginCustomer = (name: string, email: string) => {
    setState((prev) => ({
      ...prev,
      activeCustomerName: name.trim(),
      activeCustomerEmail: email.trim(),
    }));
    notify(`Signed in as ${name.trim()}.`);
  };

  const logoutCustomer = () => {
    setState((prev) => ({
      ...prev,
      activeCustomerName: null,
      activeCustomerEmail: null,
    }));
    notify('Signed out of customer account.');
  };

  const loginSellerById = (sellerId: string) => {
    const seller = state.sellers.find((s) => s.id === sellerId);
    setState((prev) => ({ ...prev, activeSellerId: sellerId }));
    if (seller) {
      notify(`Opened Seller Portal: ${seller.shopName}`);
    }
  };

  const logoutSeller = () => {
    setState((prev) => ({ ...prev, activeSellerId: null }));
    notify('Signed out of Seller Portal.');
  };

  const registerSeller = (payload: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    city: string;
    tagline: string;
    payoutAccount: string;
  }): Seller => {
    const slug =
      payload.shopName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || `shop-${Date.now()}`;

    const newSeller: Seller = {
      id: `seller-${Date.now()}`,
      shopName: payload.shopName.trim(),
      slug,
      ownerName: payload.ownerName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: payload.city.trim() || 'Lahore',
      tagline: payload.tagline.trim() || 'Curated Quality Goods',
      about: `${payload.shopName.trim()} is a registered seller storefront on IRMAAZ STORE.`,
      rating: 5.0,
      totalOrdersCount: 0,
      commissionRate: state.settings.defaultCommissionRate,
      status: 'Pending Verification',
      joinedAt: new Date().toISOString().slice(0, 10),
      refundsDeduction: 0,
      payoutAccount: payload.payoutAccount.trim() || 'Pending Bank Details',
    };

    setState((prev) => ({
      ...prev,
      sellers: [newSeller, ...prev.sellers],
      activeSellerId: newSeller.id,
    }));
    notify('Seller registration submitted. Pending Super Admin verification.');
    return newSeller;
  };

  const addToCart = (productId: string, variant?: string, quantity = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) {
      notify('This item is currently out of stock.');
      return;
    }
    const chosenVariant = variant || product.variants[0] || 'Standard';

    setState((prev) => {
      const existing = prev.cart.find(
        (item) => item.productId === productId && item.variant === chosenVariant
      );
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.productId === productId && item.variant === chosenVariant
              ? { ...item, quantity: nextQty }
              : item
          ),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          { productId, variant: chosenVariant, quantity: Math.min(product.stock, quantity) },
        ],
      };
    });

    notify(`Added ${product.name} (${product.sellerName}) to bag.`);
  };

  const updateCartQuantity = (productId: string, variant: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variant);
      return;
    }
    const product = state.products.find((p) => p.id === productId);
    const maxStock = product ? product.stock : 99;
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.productId === productId && item.variant === variant
          ? { ...item, quantity: Math.min(maxStock, quantity) }
          : item
      ),
    }));
  };

  const removeFromCart = (productId: string, variant: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      ),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const toggleWishlist = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    setState((prev) => {
      const exists = prev.wishlist.includes(productId);
      const next = exists
        ? prev.wishlist.filter((id) => id !== productId)
        : [...prev.wishlist, productId];
      if (product) {
        notify(
          exists
            ? `Removed ${product.name} from wishlist.`
            : `Saved ${product.name} to wishlist.`
        );
      }
      return { ...prev, wishlist: next };
    });
  };

  const addProductReview = (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [newReview, ...(p.reviews ?? [])];
        const nextCount = p.reviewCount + 1;
        const nextRating = Number(
          ((p.rating * p.reviewCount + review.rating) / nextCount).toFixed(1)
        );
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: nextCount,
          rating: nextRating,
        };
      }),
    }));
    notify('Thank you — your review has been published.');
  };

  const cartCount = useMemo(
    () => state.cart.reduce((acc, item) => acc + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((acc, item) => {
        const product = state.products.find((p) => p.id === item.productId);
        return acc + (product ? product.price * item.quantity : 0);
      }, 0),
    [state.cart, state.products]
  );

  const placeOrder = (payload: CheckoutPayload): Order => {
    const orderItems: OrderItem[] = state.cart
      .map((item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        if (!p) return null;
        return {
          productId: p.id,
          sellerId: p.sellerId,
          sellerName: p.sellerName,
          name: p.name,
          sku: p.sku,
          variant: item.variant,
          price: p.price,
          quantity: item.quantity,
          image: p.image,
        };
      })
      .filter((x): x is OrderItem => x !== null);

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discountAmount = 0;
    let appliedCode: string | undefined;

    if (payload.promoCode) {
      const codeUpper = payload.promoCode.trim().toUpperCase();
      const promo = state.promos.find((p) => p.code === codeUpper && p.active);
      if (promo && subtotal >= promo.minOrder) {
        appliedCode = promo.code;
        discountAmount =
          promo.type === 'percentage'
            ? Math.round((subtotal * promo.value) / 100)
            : promo.value;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingFee =
      payload.paymentMethod === 'Showroom Pickup' ||
      discountedSubtotal >= state.settings.freeShippingThreshold
        ? 0
        : state.settings.standardShippingFee;

    const totalAmount = discountedSubtotal + shippingFee;

    const nextOrderNum =
      Math.max(
        10003,
        ...state.orders.map((o) => {
          const num = parseInt(o.id.replace(/\D/g, ''), 10);
          return Number.isNaN(num) ? 10003 : num;
        })
      ) + 1;

    const parentOrderId = `#IRM${nextOrderNum}`;
    const today = new Date().toISOString().slice(0, 10);

    // Group items by sellerId to create automatic Seller-Wise Sub-Orders
    const sellerGroups = new Map<string, OrderItem[]>();
    orderItems.forEach((oi) => {
      const list = sellerGroups.get(oi.sellerId) ?? [];
      list.push(oi);
      sellerGroups.set(oi.sellerId, list);
    });

    const subOrders: SubOrder[] = Array.from(sellerGroups.entries()).map(
      ([sellerId, sItems], idx) => {
        const sellerObj = state.sellers.find((s) => s.id === sellerId);
        const subTotal = sItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
        const rate = sellerObj?.isOfficial
          ? 0
          : sellerObj?.commissionRate ?? state.settings.defaultCommissionRate;
        const commAmt = Math.round((subTotal * rate) / 100);
        const earning = subTotal - commAmt;

        return {
          id: `SUB-${nextOrderNum}-${idx + 1}`,
          subOrderNumber: `Sub Order #${idx + 1}`,
          parentOrderId,
          sellerId,
          sellerName: sellerObj?.shopName ?? sItems[0].sellerName,
          customerName: payload.customerName.trim(),
          customerPhone: payload.customerPhone.trim(),
          city: payload.city,
          address: payload.address.trim(),
          subtotal: subTotal,
          commissionRate: rate,
          commissionAmount: commAmt,
          sellerEarning: earning,
          status: 'Processing',
          courier: payload.paymentMethod === 'Showroom Pickup' ? 'Self Rider' : 'TCS',
          trackingNumber: `TCS-${Math.floor(10000000 + Math.random() * 89999999)}`,
          createdAt: today,
          items: sItems,
        };
      }
    );

    const newOrder: Order = {
      id: parentOrderId,
      customerName: payload.customerName.trim(),
      customerPhone: payload.customerPhone.trim(),
      customerEmail: payload.customerEmail.trim(),
      city: payload.city,
      address: payload.address.trim(),
      paymentMethod: payload.paymentMethod,
      promoCode: appliedCode,
      discountAmount,
      shippingFee,
      totalAmount,
      status: 'Processing',
      createdAt: today,
      items: orderItems,
      subOrders,
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const bought = orderItems
          .filter((oi) => oi.productId === prod.id)
          .reduce((s, oi) => s + oi.quantity, 0);
        if (!bought) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - bought),
          soldCount: prod.soldCount + bought,
        };
      });

      const updatedSellers = prev.sellers.map((s) => {
        const hasSub = subOrders.some((so) => so.sellerId === s.id);
        return hasSub ? { ...s, totalOrdersCount: s.totalOrdersCount + 1 } : s;
      });

      const updatedPromos = appliedCode
        ? prev.promos.map((pr) =>
            pr.code === appliedCode ? { ...pr, usageCount: pr.usageCount + 1 } : pr
          )
        : prev.promos;

      const existingCust = prev.customers.find(
        (c) =>
          c.phone === newOrder.customerPhone ||
          (newOrder.customerEmail &&
            c.email.toLowerCase() === newOrder.customerEmail.toLowerCase())
      );

      const updatedCustomers = existingCust
        ? prev.customers.map((c) =>
            c.id === existingCust.id
              ? {
                  ...c,
                  ordersCount: c.ordersCount + 1,
                  totalSpent: c.totalSpent + totalAmount,
                  lastOrderDate: newOrder.createdAt,
                }
              : c
          )
        : [
            {
              id: `cust-${Date.now()}`,
              name: newOrder.customerName,
              phone: newOrder.customerPhone,
              email: newOrder.customerEmail || 'client@irmaazstore.com',
              city: newOrder.city,
              ordersCount: 1,
              totalSpent: totalAmount,
              lastOrderDate: newOrder.createdAt,
            },
            ...prev.customers,
          ];

      return {
        ...prev,
        products: updatedProducts,
        sellers: updatedSellers,
        promos: updatedPromos,
        customers: updatedCustomers,
        orders: [newOrder, ...prev.orders],
        cart: [],
      };
    });

    notify(
      `Order ${newOrder.id} confirmed & split into ${subOrders.length} seller sub-order(s).`
    );
    return newOrder;
  };

  const addProduct = (
    product: Omit<Product, 'id' | 'soldCount' | 'rating' | 'reviewCount' | 'approvalStatus'>,
    autoApprove = false
  ) => {
    const created: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      soldCount: 0,
      rating: 5.0,
      reviewCount: 1,
      approvalStatus: autoApprove ? 'Approved' : 'Pending Approval',
      gallery: product.gallery ?? [product.image],
      reviews: [],
    };
    setState((prev) => ({
      ...prev,
      products: [created, ...prev.products],
    }));
    notify(
      autoApprove
        ? `Published "${created.name}" to the live storefront.`
        : `Uploaded "${created.name}" — status: Pending Admin Approval.`
    );
  };

  const updateProduct = (id: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
    notify('Product details updated.');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
      cart: prev.cart.filter((c) => c.productId !== id),
      wishlist: prev.wishlist.filter((w) => w !== id),
    }));
    notify('Product removed from catalog.');
  };

  const setProductApproval = (id: string, status: ApprovalStatus) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, approvalStatus: status } : p)),
    }));
    notify(`Product marked as ${status}.`);
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              subOrders: o.subOrders.map((so) => ({ ...so, status })),
            }
          : o
      ),
    }));
    notify(`Order ${orderId} updated to ${status}.`);
  };

  const updateSubOrder = (
    subOrderId: string,
    patch: { status?: OrderStatus; courier?: CourierName; trackingNumber?: string }
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        const hasTarget = o.subOrders.some((so) => so.id === subOrderId);
        if (!hasTarget) return o;
        const nextSubs = o.subOrders.map((so) =>
          so.id === subOrderId ? { ...so, ...patch } : so
        );
        const allDelivered = nextSubs.every((so) => so.status === 'Delivered');
        return {
          ...o,
          status: allDelivered ? 'Delivered' : patch.status ?? o.status,
          subOrders: nextSubs,
        };
      }),
    }));
    notify(`Sub-order ${subOrderId} updated.`);
  };

  const updateSellerStatus = (sellerId: string, status: SellerStatus) => {
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) => (s.id === sellerId ? { ...s, status } : s)),
    }));
    notify(`Seller status updated to ${status}.`);
  };

  const updateSellerCommission = (sellerId: string, rate: number) => {
    const clamped = Math.max(0, Math.min(40, rate));
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) =>
        s.id === sellerId ? { ...s, commissionRate: clamped } : s
      ),
    }));
    notify(`Commission rate updated to ${clamped}%.`);
  };

  const updateSellerProfile = (sellerId: string, patch: Partial<Seller>) => {
    setState((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s) => (s.id === sellerId ? { ...s, ...patch } : s)),
      products: patch.shopName
        ? prev.products.map((p) =>
            p.sellerId === sellerId ? { ...p, sellerName: patch.shopName! } : p
          )
        : prev.products,
    }));
    notify('Seller shop profile saved.');
  };

  const getSellerWallet = (sellerId: string): SellerWalletSummary => {
    const seller = state.sellers.find((s) => s.id === sellerId);
    const sellerSubs = allSubOrders.filter(
      (so) => so.sellerId === sellerId && so.status !== 'Cancelled'
    );
    const totalSales = sellerSubs.reduce((sum, so) => sum + so.subtotal, 0);
    const platformCommission = sellerSubs.reduce((sum, so) => sum + so.commissionAmount, 0);
    const refundsAdjustments = seller?.refundsDeduction ?? 0;

    const sellerPayouts = state.payouts.filter((p) => p.sellerId === sellerId);
    const releasedPayouts = sellerPayouts
      .filter((p) => p.status === 'Released')
      .reduce((s, p) => s + p.amount, 0);
    const pendingPayouts = sellerPayouts
      .filter((p) => p.status === 'Pending' || p.status === 'Approved')
      .reduce((s, p) => s + p.amount, 0);

    // Base historical balance so seeded sellers match realistic wallet numbers + live orders
    const seedBonus =
      sellerId === 'seller-ali-fashion'
        ? 85000
        : sellerId === 'seller-ahmed-shoes'
        ? 45000
        : sellerId === 'seller-ambre-care'
        ? 25000
        : 0;

    const grossNet = totalSales + seedBonus - platformCommission - refundsAdjustments;
    const availableBalance = Math.max(0, grossNet - releasedPayouts - pendingPayouts);

    return {
      totalSales: totalSales + seedBonus,
      platformCommission,
      refundsAdjustments,
      releasedPayouts,
      pendingPayouts,
      availableBalance,
    };
  };

  const requestPayout = (
    sellerId: string,
    amount: number,
    method: string,
    accountDetails: string
  ) => {
    const seller = state.sellers.find((s) => s.id === sellerId);
    if (!seller || amount <= 0) return;

    const newPayout: PayoutRequest = {
      id: `PAY-${Math.floor(903 + Math.random() * 900)}`,
      sellerId,
      sellerName: seller.shopName,
      amount,
      method,
      accountDetails,
      status: 'Pending',
      requestedAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      payouts: [newPayout, ...prev.payouts],
    }));
    notify(`Payout request ${newPayout.id} submitted for Admin approval.`);
  };

  const updatePayoutStatus = (payoutId: string, status: PayoutRequest['status']) => {
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === payoutId
          ? {
              ...p,
              status,
              releasedAt:
                status === 'Released' ? new Date().toISOString().slice(0, 10) : p.releasedAt,
            }
          : p
      ),
    }));
    notify(`Payout ${payoutId} marked as ${status}.`);
  };

  const submitReturnRequest = (payload: {
    orderId: string;
    subOrderId: string;
    customerName: string;
    productName: string;
    reason: string;
  }) => {
    const matchingSub = allSubOrders.find(
      (so) =>
        so.id.toLowerCase() === payload.subOrderId.trim().toLowerCase() ||
        so.parentOrderId.toLowerCase() === payload.orderId.trim().toLowerCase()
    );

    const newReturn: ReturnRequest = {
      id: `RET-${Math.floor(302 + Math.random() * 600)}`,
      orderId: payload.orderId.trim(),
      subOrderId: matchingSub?.id ?? (payload.subOrderId.trim() || 'SUB-GENERAL'),
      sellerId: matchingSub?.sellerId ?? 'seller-irmaaz',
      sellerName: matchingSub?.sellerName ?? 'IRMAAZ Official Store',
      customerName: payload.customerName.trim(),
      productName: payload.productName.trim(),
      reason: payload.reason.trim(),
      refundAmount: matchingSub?.subtotal ?? 0,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      returns: [newReturn, ...prev.returns],
    }));
    notify(`Return & Refund request ${newReturn.id} submitted.`);
  };

  const updateReturnStatus = (returnId: string, status: ReturnRequest['status']) => {
    setState((prev) => {
      const target = prev.returns.find((r) => r.id === returnId);
      const shouldDeduct =
        target && target.status !== 'Refunded' && status === 'Refunded' && target.refundAmount > 0;

      return {
        ...prev,
        returns: prev.returns.map((r) => (r.id === returnId ? { ...r, status } : r)),
        sellers: shouldDeduct
          ? prev.sellers.map((s) =>
              s.id === target.sellerId
                ? { ...s, refundsDeduction: s.refundsDeduction + target.refundAmount }
                : s
            )
          : prev.sellers,
      };
    });
    notify(`Return ${returnId} updated to ${status}.`);
  };

  const createTicket = (payload: {
    subject: string;
    category: TicketCategory;
    requesterName: string;
    requesterPhone: string;
    requesterEmail: string;
    requesterRole: 'Customer' | 'Seller';
    relatedOrderId?: string;
    message: string;
  }): SupportTicket => {
    const today = new Date().toISOString().slice(0, 10);
    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(505 + Math.random() * 490)}`,
      subject: payload.subject.trim(),
      category: payload.category,
      requesterName: payload.requesterName.trim(),
      requesterPhone: payload.requesterPhone.trim(),
      requesterEmail: payload.requesterEmail.trim(),
      requesterRole: payload.requesterRole,
      relatedOrderId: payload.relatedOrderId?.trim() || undefined,
      assignedTo: 'Support Lead',
      status: 'Open',
      createdAt: today,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: payload.requesterRole,
          senderName: payload.requesterName.trim(),
          body: payload.message.trim(),
          createdAt: today,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets],
    }));
    notify(`Support ticket ${ticket.id} created.`);
    return ticket;
  };

  const replyToTicket = (
    ticketId: string,
    senderRole: 'Customer' | 'Seller' | 'Admin',
    senderName: string,
    body: string
  ) => {
    if (!body.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: senderRole === 'Admin' && t.status === 'Open' ? 'In Progress' : t.status,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderRole,
                  senderName,
                  body: body.trim(),
                  createdAt: today,
                },
              ],
            }
          : t
      ),
    }));
    notify(`Reply posted to ${ticketId}.`);
  };

  const updateTicketStatus = (
    ticketId: string,
    status: SupportTicket['status'],
    assignedTo?: string
  ) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? { ...t, status, assignedTo: assignedTo ?? t.assignedTo }
          : t
      ),
    }));
    notify(`Ticket ${ticketId} marked as ${status}.`);
  };

  const addCategory = (category: Omit<CategoryItem, 'id' | 'slug'>) => {
    const slug = category.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { ...category, id: `cat-${Date.now()}`, slug: slug || `cat-${Date.now()}` },
      ],
    }));
    notify(`Category "${category.name}" created.`);
  };

  const deleteCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    notify('Category removed.');
  };

  const addPromo = (promo: Omit<PromoCode, 'id' | 'usageCount'>) => {
    setState((prev) => ({
      ...prev,
      promos: [
        {
          ...promo,
          code: promo.code.trim().toUpperCase(),
          id: `promo-${Date.now()}`,
          usageCount: 0,
        },
        ...prev.promos,
      ],
    }));
    notify(`Promo code ${promo.code.trim().toUpperCase()} activated.`);
  };

  const togglePromoActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      promos: prev.promos.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
  };

  const deletePromo = (id: string) => {
    setState((prev) => ({
      ...prev,
      promos: prev.promos.filter((p) => p.id !== id),
    }));
    notify('Promo code deleted.');
  };

  const addStaffMember = (member: Omit<StaffMember, 'id'>) => {
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, { ...member, id: `stf-${Date.now()}` }],
    }));
    notify(`Added ${member.name} (${member.role}).`);
  };

  const toggleStaffActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  };

  const updateSettings = (patch: Partial<StoreSettings>) => {
    setState((prev) => {
      const nextSettings = { ...prev.settings, ...patch };
      // Also update default commission rate for non-official sellers if desired
      return {
        ...prev,
        settings: nextSettings,
      };
    });
    notify('Marketplace settings saved.');
  };

  const exportStoreBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `irmaaz-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Marketplace JSON backup downloaded.');
    } catch {
      notify('Backup ready in browser storage.');
    }
  };

  const resetAllData = () => {
    const fresh: PersistedState = {
      sellers: INITIAL_SELLERS,
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      orders: INITIAL_ORDERS,
      customers: INITIAL_CUSTOMERS,
      promos: INITIAL_PROMOS,
      payouts: INITIAL_PAYOUTS,
      returns: INITIAL_RETURNS,
      tickets: INITIAL_TICKETS,
      staff: INITIAL_STAFF,
      settings: INITIAL_SETTINGS,
      cart: [],
      wishlist: [],
      activeCustomerName: null,
      activeCustomerEmail: null,
      activeSellerId: null,
    };
    setState(fresh);
    notify('Marketplace restored to default seed state.');
  };

  const revenueHistory = useMemo(() => {
    const liveSum = state.orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return REVENUE_HISTORY.map((pt, idx) =>
      idx === REVENUE_HISTORY.length - 1
        ? { ...pt, revenue: Math.max(pt.revenue, liveSum + 350000) }
        : pt
    );
  }, [state.orders]);

  return (
    <StoreContext.Provider
      value={{
        sellers: state.sellers,
        products: state.products,
        liveProducts,
        categories: state.categories,
        orders: state.orders,
        allSubOrders,
        customers: state.customers,
        promos: state.promos,
        payouts: state.payouts,
        returns: state.returns,
        tickets: state.tickets,
        staff: state.staff,
        settings: state.settings,
        cart: state.cart,
        wishlist: state.wishlist,
        revenueHistory,
        cartCount,
        cartSubtotal,
        notification,
        activeCustomerName: state.activeCustomerName,
        activeCustomerEmail: state.activeCustomerEmail,
        activeSellerId: state.activeSellerId,
        activeSeller,
        clearNotification,
        notify,
        loginCustomer,
        logoutCustomer,
        loginSellerById,
        logoutSeller,
        registerSeller,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        addProductReview,
        placeOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        setProductApproval,
        updateOrderStatus,
        updateSubOrder,
        updateSellerStatus,
        updateSellerCommission,
        updateSellerProfile,
        getSellerWallet,
        requestPayout,
        updatePayoutStatus,
        submitReturnRequest,
        updateReturnStatus,
        createTicket,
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
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
