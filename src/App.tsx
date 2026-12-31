import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminPanelPage } from './components/AdminPanelPage';
import { CampaignBanner } from './components/CampaignBanner';
import { CartCheckoutPage, OrderSubmissionPayload } from './components/CartCheckoutPage';
import { CartDrawer } from './components/CartDrawer';
import { CatalogPage } from './components/CatalogPage';
import { ChatWidget } from './components/ChatWidget';
import { ClaimsPage } from './components/ClaimsPage';
import { CompareBarAndModal } from './components/CompareBarAndModal';
import { FlyToCartLayer, FlyingCartItem } from './components/FlyToCartLayer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ImageSearchModal } from './components/ImageSearchModal';
import { InvoiceModal } from './components/InvoiceModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrderTrackPage } from './components/OrderTrackPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { QuickViewModal } from './components/QuickViewModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { TradeInPage } from './components/TradeInPage';
import { WarrantyCheckerPage } from './components/WarrantyCheckerPage';
import { WishlistDrawer } from './components/WishlistDrawer';
import { DEFAULT_CART, DEFAULT_STORE_SETTINGS, PRODUCTS } from './data/products';
import { useTheme } from './hooks/useTheme';
import {
  CartItem,
  Coupon,
  FilterCategory,
  Lang,
  OrderRecord,
  PageRoute,
  Product,
  ProductColorOption,
  ProductVariantOption,
  SortOption,
  StoreSettings,
  SubCategory,
} from './types';
import { computeVariantPrice, getCartItemKey } from './utils/productVariants';

function readStoredLang(): Lang {
  try {
    const val = localStorage.getItem('sgbd_lang');
    return val === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

function readStoredCart(catalog: Product[]): CartItem[] {
  try {
    const raw = localStorage.getItem('sgbd_cart');
    if (!raw) return DEFAULT_CART;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CART;
    return parsed.map((item: CartItem) => {
      const latest = catalog.find((p) => p.id === item.id);
      const cartKey = item.cartKey || getCartItemKey(item.id, item.colorEn, item.variantLabelEn);
      return latest
        ? {
            ...item,
            cartKey,
            name: latest.name,
            price: computeVariantPrice(latest, item.variantLabelEn),
            img: latest.img,
          }
        : { ...item, cartKey };
    });
  } catch {
    return DEFAULT_CART;
  }
}

function readStoredNumberArray(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n): n is number => typeof n === 'number' && Number.isInteger(n))
      : [];
  } catch {
    return [];
  }
}

function readStoredLastOrder(): OrderRecord | null {
  try {
    const raw = localStorage.getItem('sgbd_last_order');
    if (!raw) return null;
    return JSON.parse(raw) as OrderRecord;
  } catch {
    return null;
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [lang, setLang] = useState<Lang>(readStoredLang);
  const [activePage, setActivePage] = useState<PageRoute>('home');

  // Live store state synced with Express backend
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);

  // Admin auth token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const [selectedProductId, setSelectedProductId] = useState<number>(PRODUCTS[0].id);
  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart(PRODUCTS));
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(readStoredLastOrder);

  // Wishlist, Compare & Recently Viewed state
  const [wishlistIds, setWishlistIds] = useState<number[]>(() =>
    readStoredNumberArray('sgbd_wishlist')
  );
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() =>
    readStoredNumberArray('sgbd_recent')
  );

  // Catalog filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategory | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState(() => {
    const highest = PRODUCTS.reduce((m, p) => Math.max(m, p.price), 25000);
    return Math.ceil(highest / 1000) * 1000;
  });
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Fly-to-Cart animation state
  const [flyingItems, setFlyingItems] = useState<FlyingCartItem[]>([]);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const flyIdRef = useRef(1);

  // Drawers & Modals
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);
  const [isImageSearchOpen, setIsImageSearchOpen] = useState(false);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as {
        products?: Product[];
        settings?: StoreSettings;
        coupons?: Coupon[];
      };
      if (Array.isArray(data.products) && data.products.length > 0) {
        const liveProducts = data.products;
        setProducts(liveProducts);
        setMaxPrice((prev) => {
          const highest = liveProducts.reduce((m, p) => Math.max(m, p.price), 25000);
          const ceilMax = Math.ceil(highest / 1000) * 1000;
          return prev < highest ? ceilMax : prev;
        });
        setCart((prevCart) =>
          prevCart.map((item) => {
            const latest = liveProducts.find((p) => p.id === item.id);
            return latest
              ? {
                  ...item,
                  cartKey:
                    item.cartKey ||
                    getCartItemKey(item.id, item.colorEn, item.variantLabelEn),
                  name: latest.name,
                  price: computeVariantPrice(latest, item.variantLabelEn),
                  img: latest.img,
                }
              : item;
          })
        );
      }
      if (data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
      if (Array.isArray(data.coupons)) {
        setAvailableCoupons(data.coupons);
      }
    } catch {
      // Keep bundled fallback catalog if server bootstrap fails temporarily
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || products[0] || PRODUCTS[0],
    [products, selectedProductId]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [products, wishlistIds]
  );

  const compareProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [products, compareIds]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [products, recentlyViewedIds]
  );

  useEffect(() => {
    try {
      localStorage.setItem('sgbd_lang', lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('sgbd_wishlist', JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem('sgbd_recent', JSON.stringify(recentlyViewedIds));
    } catch {
      // Ignore storage errors
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    const titles: Record<PageRoute, { bn: string; en: string }> = {
      home: { bn: 'Smart Gadget BD — হোমপেজ', en: 'Smart Gadget BD — Home' },
      catalog: {
        bn: 'সকল পণ্য ও সার্চ — Smart Gadget BD',
        en: 'Product Catalog & Search — Smart Gadget BD',
      },
      product: {
        bn: `${selectedProduct.name} — Smart Gadget BD`,
        en: `${selectedProduct.name} — Smart Gadget BD`,
      },
      cart: {
        bn: 'শপিং কার্ট ও অর্ডার — Smart Gadget BD',
        en: 'Shopping Cart & Checkout — Smart Gadget BD',
      },
      track: {
        bn: 'অর্ডার ট্র্যাকিং — Smart Gadget BD',
        en: 'Track Order — Smart Gadget BD',
      },
      claims: {
        bn: 'রিটার্ন, রিপ্লেসমেন্ট ও ওয়ারেন্টি — Smart Gadget BD',
        en: 'Returns, Replacement & Warranty — Smart Gadget BD',
      },
      tradein: {
        bn: 'ট্রেড-ইন ও ফোন এক্সচেঞ্জ — Smart Gadget BD',
        en: 'Trade-In & Exchange — Smart Gadget BD',
      },
      warranty: {
        bn: 'ওয়ারেন্টি ও সিরিয়াল চেকার — Smart Gadget BD',
        en: 'Warranty & Serial Checker — Smart Gadget BD',
      },
      admin: {
        bn: 'এডমিন প্যানেল — Smart Gadget BD',
        en: 'Admin Panel — Smart Gadget BD',
      },
    };
    document.title = titles[activePage][lang];
  }, [activePage, lang, selectedProduct.name]);

  useEffect(() => {
    try {
      localStorage.setItem('sgbd_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const navigateTo = (page: PageRoute) => {
    setIsCartDrawerOpen(false);
    setIsWishlistOpen(false);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCartDrawer = () => {
    if (activePage === 'cart') return;
    setIsWishlistOpen(false);
    setIsCartDrawerOpen(true);
  };

  const handleOpenWishlist = () => {
    setIsCartDrawerOpen(false);
    setIsWishlistOpen(true);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
      showToast(
        exists
          ? lang === 'bn'
            ? `${product.name} পছন্দের তালিকা থেকে সরানো হয়েছে।`
            : `${product.name} removed from wishlist.`
          : lang === 'bn'
            ? `${product.name} পছন্দের তালিকায় সেভ করা হয়েছে!`
            : `${product.name} saved to wishlist!`
      );
      return next;
    });
  };

  const handleToggleCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) {
        showToast(
          lang === 'bn'
            ? 'একসাথে সর্বোচ্চ ৩টি পণ্য তুলনা করা যাবে।'
            : 'You can compare up to 3 products at once.'
        );
        return prev;
      }
      showToast(
        lang === 'bn'
          ? `${product.name} তুলনার তালিকায় যোগ হয়েছে।`
          : `${product.name} added to compare.`
      );
      return [...prev, product.id];
    });
  };

  const handleOpenCatalog = (
    category?: FilterCategory,
    query?: string,
    subCat?: SubCategory | null
  ) => {
    if (category !== undefined) {
      setSelectedCategory(category);
    }
    if (subCat !== undefined) {
      setSelectedSubCategory(subCat);
    } else if (category !== undefined) {
      setSelectedSubCategory(null);
    }
    if (query !== undefined) {
      setSearchQuery(query);
    }
    navigateTo('catalog');
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (activePage !== 'catalog') {
      navigateTo('catalog');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSubCategory(null);
    setSelectedBrand('all');
    const highest = products.reduce((m, p) => Math.max(m, p.price), 25000);
    setMaxPrice(Math.ceil(highest / 1000) * 1000);
    setSortBy('featured');
  };

  const handleSelectBrand = (brandId: string) => {
    setSelectedCategory('all');
    setSelectedSubCategory(null);
    setSearchQuery('');
    setSelectedBrand(brandId);
    const highest = products.reduce((m, p) => Math.max(m, p.price), 25000);
    setMaxPrice(Math.ceil(highest / 1000) * 1000);
    navigateTo('catalog');
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setRecentlyViewedIds((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8)
    );
    navigateTo('product');
  };

  const launchFlyToCart = useCallback((product: Product, sourceEl?: HTMLElement | null) => {
    if (typeof window === 'undefined') return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('[data-cart-target]')
    );
    const visibleTarget = targets.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    if (!visibleTarget || !sourceEl) {
      setCartPulseKey((k) => k + 1);
      return;
    }

    const srcRect = sourceEl.getBoundingClientRect();
    const tgtRect = visibleTarget.getBoundingClientRect();
    const startSize = Math.min(112, Math.max(56, Math.min(srcRect.width, srcRect.height) * 0.55));
    const id = flyIdRef.current++;

    setFlyingItems((prev) => [
      ...prev,
      {
        id,
        img: product.img,
        alt: product.name,
        startX: srcRect.left + srcRect.width / 2,
        startY: srcRect.top + srcRect.height / 2,
        startSize,
        targetX: tgtRect.left + tgtRect.width / 2,
        targetY: tgtRect.top + tgtRect.height / 2,
      },
    ]);
  }, []);

  const handleFlyComplete = useCallback((id: number) => {
    setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    setCartPulseKey((k) => k + 1);
  }, []);

  const addItemToCart = (
    product: Product,
    qty = 1,
    color?: ProductColorOption,
    silent = false,
    sourceEl?: HTMLElement | null,
    variant?: ProductVariantOption | null
  ) => {
    if (!product.inStock) {
      showToast(lang === 'bn' ? 'পণ্যটি বর্তমানে স্টকে নেই।' : 'This product is out of stock.');
      return;
    }
    const chosenColor = color || product.colors[0] || {
      id: 'default',
      labelBn: 'স্ট্যান্ডার্ড',
      labelEn: 'Standard',
    };
    const unitPrice = product.price + (variant?.priceDelta || 0);
    const cartKey = getCartItemKey(product.id, chosenColor.labelEn, variant?.labelEn);

    setCart((prev) => {
      const existing = prev.find(
        (item) => (item.cartKey || getCartItemKey(item.id, item.colorEn, item.variantLabelEn)) === cartKey
      );
      if (existing) {
        return prev.map((item) => {
          const k = item.cartKey || getCartItemKey(item.id, item.colorEn, item.variantLabelEn);
          return k === cartKey
            ? {
                ...item,
                cartKey,
                price: unitPrice,
                qty: item.qty + qty,
                colorBn: chosenColor.labelBn,
                colorEn: chosenColor.labelEn,
              }
            : item;
        });
      }
      return [
        ...prev,
        {
          id: product.id,
          cartKey,
          name: product.name,
          price: unitPrice,
          qty,
          img: product.img,
          colorBn: chosenColor.labelBn,
          colorEn: chosenColor.labelEn,
          ...(variant ? { variantLabelBn: variant.labelBn, variantLabelEn: variant.labelEn } : {}),
        },
      ];
    });

    if (!silent) {
      launchFlyToCart(product, sourceEl);
      showToast(
        lang === 'bn'
          ? `${product.name} কার্টে যোগ করা হয়েছে!`
          : `${product.name} added to cart!`
      );
    }
  };

  const handleOrderNow = (
    product: Product,
    qty: number,
    color: ProductColorOption,
    variant?: ProductVariantOption | null
  ) => {
    addItemToCart(product, qty, color, true, null, variant);
    navigateTo('cart');
  };

  const handleUpdateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        const k = item.cartKey || String(item.id);
        return k === key ? { ...item, qty: Math.max(1, item.qty + delta) } : item;
      })
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => (item.cartKey || String(item.id)) !== key));
  };

  const handlePlaceOrder = async (payload: OrderSubmissionPayload): Promise<OrderRecord> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as OrderRecord & { error?: string };
    if (!res.ok || !data.orderId) {
      throw new Error(data.error || 'Order failed');
    }
    setLastOrder(data);
    setCart([]);
    try {
      localStorage.setItem('sgbd_last_order', JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
    void refreshStore();
    return data;
  };

  const handleAdminLogout = useCallback(async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors during logout
      }
    }
    setAdminToken(null);
    setAdminEmail(null);
    if (activePage === 'admin') {
      setActivePage('home');
    }
    showToast(
      lang === 'bn'
        ? 'এডমিন থেকে সফলভাবে লগআউট হয়েছে।'
        : 'Logged out from Admin successfully.'
    );
  }, [activePage, adminToken, lang, showToast]);

  const toastNode = toastMsg ? (
    <div
      role="status"
      aria-live="polite"
      className="no-print animate-toast-in fixed bottom-20 md:bottom-6 left-4 md:left-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg bg-light-inverse-surface text-light-inverse-on-surface shadow-md"
    >
      <CheckCircle2 className="w-5 h-5 text-brand-orange shrink-0" aria-hidden="true" />
      <span className="font-label text-label-lg">{toastMsg}</span>
    </div>
  ) : null;

  if (activePage === 'admin') {
    return (
      <div className="min-h-screen bg-light-surface text-light-on-surface font-body flex flex-col">
        <ScrollProgressBar />
        <AdminPanelPage
          lang={lang}
          onLangChange={setLang}
          token={adminToken}
          adminEmail={adminEmail}
          onAuthChange={(nextToken, nextEmail) => {
            setAdminToken(nextToken);
            setAdminEmail(nextEmail);
          }}
          products={products}
          settings={settings}
          onStoreUpdated={refreshStore}
          onBackToStore={() => navigateTo('home')}
          showToast={showToast}
          onOpenInvoice={(order) => setInvoiceOrder(order)}
        />
        <InvoiceModal
          order={invoiceOrder}
          settings={settings}
          lang={lang}
          onClose={() => setInvoiceOrder(null)}
        />
        {toastNode}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body flex flex-col">
      <ScrollProgressBar />
      <Header
        lang={lang}
        onLangChange={setLang}
        activePage={activePage}
        onNavigate={navigateTo}
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        settings={settings}
        isAdminLoggedIn={Boolean(adminToken)}
        onAdminLogout={() => void handleAdminLogout()}
        cartPulseKey={cartPulseKey}
        onOpenCartDrawer={handleOpenCartDrawer}
        wishlistCount={wishlistProducts.length}
        onOpenWishlist={handleOpenWishlist}
        products={products}
        onOpenProduct={handleOpenProduct}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenImageSearch={() => setIsImageSearchOpen(true)}
      />

      <CampaignBanner
        lang={lang}
        settings={settings}
        onShopCampaign={() => handleOpenCatalog('all', '')}
        onCopyCoupon={(code) =>
          showToast(
            lang === 'bn'
              ? `${code} কুপন কোড কপি হয়েছে!`
              : `Promo code ${code} copied!`
          )
        }
      />

      <div key={activePage} className="animate-page-enter flex-1 flex flex-col">
        {activePage === 'home' && (
          <HomePage
            lang={lang}
            products={products}
            coupons={availableCoupons}
            settings={settings}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={handleSearchSubmit}
            onOpenCatalog={handleOpenCatalog}
            onOpenCatalogWithBudget={(priceCap, sort) => {
              setSelectedCategory('all');
              setSelectedSubCategory(null);
              setSearchQuery('');
              const highest = products.reduce((m, p) => Math.max(m, p.price), 25000);
              setMaxPrice(priceCap !== null ? priceCap : Math.ceil(highest / 1000) * 1000);
              setSortBy(sort || 'featured');
              navigateTo('catalog');
            }}
            onOpenProduct={handleOpenProduct}
            onQuickView={(product) => setQuickViewProduct(product)}
            onAddToCart={(product, sourceEl) =>
              addItemToCart(product, 1, undefined, false, sourceEl)
            }
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            recentlyViewedProducts={recentlyViewedProducts}
            onOpenTrack={() => navigateTo('track')}
            onOpenTradeIn={() => navigateTo('tradein')}
            onOpenWarranty={() => navigateTo('warranty')}
            onOpenImageSearch={() => setIsImageSearchOpen(true)}
            onSelectBrand={handleSelectBrand}
            showToast={showToast}
            onCopyCoupon={(code) =>
              showToast(
                lang === 'bn'
                  ? `${code} কুপন কোড কপি হয়েছে!`
                  : `Promo code ${code} copied!`
              )
            }
          />
        )}

        {activePage === 'catalog' && (
          <CatalogPage
            lang={lang}
            products={products}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedSubCategory={selectedSubCategory}
            onSubCategoryChange={setSelectedSubCategory}
            selectedBrand={selectedBrand}
            onBrandChange={setSelectedBrand}
            maxPrice={maxPrice}
            onMaxPriceChange={setMaxPrice}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onResetFilters={handleResetFilters}
            onOpenProduct={handleOpenProduct}
            onQuickView={(product) => setQuickViewProduct(product)}
            onAddToCart={(product, sourceEl) =>
              addItemToCart(product, 1, undefined, false, sourceEl)
            }
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {activePage === 'product' && (
          <ProductDetailPage
            lang={lang}
            products={products}
            product={selectedProduct}
            settings={settings}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            isCompared={compareIds.includes(selectedProduct.id)}
            recentlyViewedProducts={recentlyViewedProducts}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onNavigateHome={() => navigateTo('home')}
            onOpenCatalog={(cat) => handleOpenCatalog(cat || 'all', '')}
            onOpenProduct={handleOpenProduct}
            onAddToCart={(product, qty, color, sourceEl, variant) =>
              addItemToCart(product, qty, color, false, sourceEl, variant)
            }
            onOrderNow={handleOrderNow}
          />
        )}

        {activePage === 'cart' && (
          <CartCheckoutPage
            lang={lang}
            cart={cart}
            products={products}
            settings={settings}
            availableCoupons={availableCoupons}
            lastOrder={lastOrder}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onAddProduct={(p) => addItemToCart(p, 1)}
            onPlaceOrder={handlePlaceOrder}
            onBrowseCatalog={() => handleOpenCatalog('all', '')}
            onOpenInvoice={(order) => setInvoiceOrder(order)}
            onOpenTrack={() => navigateTo('track')}
          />
        )}

        {activePage === 'track' && (
          <OrderTrackPage
            lang={lang}
            lastOrder={lastOrder}
            onOpenInvoice={(order) => setInvoiceOrder(order)}
            onBrowseCatalog={() => handleOpenCatalog('all', '')}
            onOpenClaims={() => navigateTo('claims')}
          />
        )}

        {activePage === 'claims' && (
          <ClaimsPage
            lang={lang}
            lastOrder={lastOrder}
            onBrowseCatalog={() => handleOpenCatalog('all', '')}
          />
        )}

        {activePage === 'tradein' && (
          <TradeInPage
            lang={lang}
            onBrowseCatalog={() => handleOpenCatalog('all', '')}
          />
        )}

        {activePage === 'warranty' && (
          <WarrantyCheckerPage
            lang={lang}
            lastOrder={lastOrder}
            onOpenClaims={() => navigateTo('claims')}
          />
        )}
      </div>

      <Footer
        lang={lang}
        activePage={activePage}
        settings={settings}
        isAdminLoggedIn={Boolean(adminToken)}
        onNavigateHome={() => navigateTo('home')}
        onOpenTrack={() => navigateTo('track')}
        onOpenClaims={() => navigateTo('claims')}
        onOpenTradeIn={() => navigateTo('tradein')}
        onOpenWarranty={() => navigateTo('warranty')}
        onOpenAdmin={() => navigateTo('admin')}
        onAdminLogout={() => void handleAdminLogout()}
      />

      <MobileBottomNav
        lang={lang}
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenCartDrawer={handleOpenCartDrawer}
        onOpenWishlist={handleOpenWishlist}
        cartCount={totalCartCount}
        wishlistCount={wishlistProducts.length}
      />

      <CartDrawer
        open={isCartDrawerOpen}
        lang={lang}
        cart={cart}
        products={products}
        settings={settings}
        onClose={() => setIsCartDrawerOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onAddProduct={(p) => addItemToCart(p, 1)}
        onCheckout={() => navigateTo('cart')}
        onBrowseCatalog={() => handleOpenCatalog('all', '')}
      />

      <WishlistDrawer
        open={isWishlistOpen}
        lang={lang}
        items={wishlistProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={(id) => setWishlistIds((prev) => prev.filter((x) => x !== id))}
        onClearAll={() => setWishlistIds([])}
        onMoveToCart={(product) => addItemToCart(product, 1)}
        onOpenProduct={handleOpenProduct}
        onBrowseCatalog={() => handleOpenCatalog('all', '')}
      />

      <CompareBarAndModal
        lang={lang}
        products={compareProducts}
        modalOpen={isCompareModalOpen}
        onOpenModal={() => setIsCompareModalOpen(true)}
        onCloseModal={() => setIsCompareModalOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClearAll={() => {
          setCompareIds([]);
          setIsCompareModalOpen(false);
        }}
        onAddToCart={(product) => addItemToCart(product, 1)}
        onOpenProduct={handleOpenProduct}
      />

      <InvoiceModal
        order={invoiceOrder}
        settings={settings}
        lang={lang}
        onClose={() => setInvoiceOrder(null)}
      />

      <ChatWidget
        lang={lang}
        products={products}
        onOpenProduct={handleOpenProduct}
      />

      <QuickViewModal
        product={quickViewProduct}
        lang={lang}
        settings={settings}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        isCompared={quickViewProduct ? compareIds.includes(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, qty, color, sourceEl, variant) =>
          addItemToCart(product, qty, color, false, sourceEl, variant)
        }
        onViewDetails={(product) => handleOpenProduct(product)}
      />

      <ImageSearchModal
        open={isImageSearchOpen}
        lang={lang}
        onClose={() => setIsImageSearchOpen(false)}
        onOpenProduct={handleOpenProduct}
        onAddToCart={(product) => addItemToCart(product, 1)}
      />

      <FlyToCartLayer items={flyingItems} onComplete={handleFlyComplete} />

      <OfflineIndicator lang={lang} />

      {toastNode}
    </div>
  );
}
