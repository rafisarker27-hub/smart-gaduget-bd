import { useEffect, useState } from 'react';
import {
  Camera,
  Heart,
  Lock,
  LogOut,
  Moon,
  PackageSearch,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Truck,
} from 'lucide-react';
import { ThemeMode } from '../hooks/useTheme';
import { Lang, PageRoute, Product, StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';
import { LiveSearchBar } from './LiveSearchBar';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  products?: Product[];
  onOpenProduct?: (product: Product) => void;
  settings: StoreSettings;
  isAdminLoggedIn: boolean;
  onAdminLogout: () => void;
  cartPulseKey?: number;
  onOpenCartDrawer?: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onOpenImageSearch?: () => void;
}

export function Header({
  lang,
  onLangChange,
  activePage,
  onNavigate,
  cartCount,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  products = [],
  onOpenProduct,
  settings,
  isAdminLoggedIn,
  onAdminLogout,
  cartPulseKey = 0,
  onOpenCartDrawer,
  wishlistCount = 0,
  onOpenWishlist,
  theme = 'light',
  onToggleTheme,
  onOpenImageSearch,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const utilityMessage = (() => {
    if (activePage === 'product') {
      return {
        icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
        text: lang === 'bn' ? '১২ মাসের অফিসিয়াল ওয়ারেন্টি' : '12 Months Official Warranty',
      };
    }
    if (activePage === 'cart') {
      return {
        icon: <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />,
        text:
          lang === 'bn'
            ? 'নিরাপদ অনলাইন অর্ডার ও ক্যাশ অন ডেলিভারি'
            : 'Secure Online Order & Cash on Delivery',
      };
    }
    return {
      icon: <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />,
      text: lang === 'bn' ? settings.announcementBn : settings.announcementEn,
    };
  })();

  const searchPlaceholder =
    activePage === 'catalog'
      ? lang === 'bn'
        ? 'পণ্য খুঁজুন (যেমন: Amazfit, Sony, Anker)...'
        : 'Search gadgets (e.g. Amazfit, Sony, Anker)...'
      : lang === 'bn'
        ? 'ইয়ারবাডস, স্মার্টওয়াচ বা পাওয়ার ব্যাংক খুঁজুন...'
        : 'Search earbuds, smartwatch, power bank...';

  return (
    <>
      {/* Desktop Top Utility Bar */}
      <div className="hidden md:block bg-light-primary text-light-on-primary">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-label-md whitespace-nowrap">
              {utilityMessage.icon}
              <span>{utilityMessage.text}</span>
            </span>
            {activePage === 'home' && (
              <span className="hidden lg:inline-flex items-center gap-1.5 text-label-md whitespace-nowrap">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'bn'
                    ? '১০০% অরিজিনাল ও অফিসিয়াল ওয়ারেন্টি'
                    : '100% Authentic & Official Warranty'}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton lang={lang} />
            {(activePage === 'home' || activePage === 'catalog') && (
              <span className="hidden lg:inline font-mono text-mono-md whitespace-nowrap tabular-nums">
                {settings.hotline}
              </span>
            )}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary-container border border-light-outline hover:bg-white/15 text-light-on-primary cursor-pointer transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                ) : (
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-primary-container border border-light-outline hover:bg-white/15 font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                <span>
                  {isAdminLoggedIn
                    ? lang === 'bn'
                      ? 'এডমিন প্যানেল'
                      : 'Admin Panel'
                    : lang === 'bn'
                      ? 'এডমিন লগইন'
                      : 'Admin Login'}
                </span>
              </button>
              {isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'লগআউট' : 'Logout'}</span>
                </button>
              )}
            </div>
            <div
              className="inline-flex items-center rounded-full bg-light-primary-container border border-light-outline p-0.5"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                onClick={() => onLangChange('bn')}
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-label transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary hover:opacity-85'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-label transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary hover:opacity-85'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (Desktop & Mobile) */}
      <header
        className={`sticky top-0 z-30 border-b border-light-outline-variant transition-all duration-300 ${
          scrolled
            ? 'bg-light-surface-container-lowest/90 backdrop-blur-md shadow-md'
            : 'bg-light-surface-container-lowest'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3 md:gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky rounded-md"
            aria-label="Smart Gadget BD Home"
          >
            <span className="hidden md:inline-flex">
              <BrandLogo />
            </span>
            <span className="inline-flex md:hidden">
              <BrandLogo compact />
            </span>
          </button>

          {/* Desktop Live Searchbar with auto-suggestions & recent history */}
          {(activePage === 'home' || activePage === 'catalog') && (
            <LiveSearchBar
              lang={lang}
              products={products}
              value={searchQuery}
              onChange={onSearchChange}
              onSubmit={onSearchSubmit}
              onSelectProduct={(prod) => {
                if (onOpenProduct) {
                  onOpenProduct(prod);
                } else {
                  onSearchSubmit(prod.name);
                }
              }}
              placeholder={searchPlaceholder}
              className="hidden md:block flex-1 max-w-xl"
              onOpenImageSearch={onOpenImageSearch}
            />
          )}

          {/* Desktop Navigation & Cart */}
          <nav className="hidden md:flex items-center gap-6 shrink-0" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
                activePage === 'home'
                  ? 'text-light-primary border-b-2 border-brand-orange pb-0.5'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {lang === 'bn' ? 'হোম' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className={`font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
                activePage === 'catalog'
                  ? 'text-light-primary border-b-2 border-brand-orange pb-0.5'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {lang === 'bn' ? 'সকল পণ্য' : 'Products'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className={`hidden lg:inline-flex items-center gap-1 font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
                activePage === 'track'
                  ? 'text-light-primary border-b-2 border-brand-orange pb-0.5'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <PackageSearch className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ট্র্যাক' : 'Track'}</span>
            </button>
            {onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                aria-label={lang === 'bn' ? 'পছন্দের তালিকা' : 'Wishlist'}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary transition-colors cursor-pointer shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${wishlistCount > 0 ? 'text-light-secondary fill-current' : 'text-light-primary'}`}
                  aria-hidden="true"
                />
                {wishlistCount > 0 && (
                  <span className="animate-badge-pop absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[10px] leading-none tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}
            {activePage !== 'cart' ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('product')}
                  className={`hidden xl:inline font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
                    activePage === 'product'
                      ? 'text-light-primary border-b-2 border-brand-orange pb-0.5'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {lang === 'bn' ? 'স্পটলাইট' : 'Featured'}
                </button>
                <button
                  type="button"
                  data-cart-target="desktop"
                  onClick={() => (onOpenCartDrawer ? onOpenCartDrawer() : onNavigate('cart'))}
                  className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label="Shopping Cart"
                >
                  {cartPulseKey > 0 && (
                    <span
                      key={`d-ripple-${cartPulseKey}`}
                      aria-hidden="true"
                      className="animate-cart-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-brand-orange"
                    />
                  )}
                  <span
                    key={`d-catch-${cartPulseKey}`}
                    className={`inline-flex items-center gap-2 ${
                      cartPulseKey > 0 ? 'animate-cart-catch' : ''
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span className="hidden sm:inline font-label text-label-lg text-light-on-surface">
                      {lang === 'bn' ? 'কার্ট' : 'Cart'}
                    </span>
                    <span
                      key={`d-cart-${cartCount}`}
                      className="animate-badge-pop inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm tabular-nums"
                    >
                      {cartCount}
                    </span>
                  </span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="font-label text-label-lg text-light-primary border-b-2 border-brand-orange pb-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'bn' ? 'কার্ট ও অর্ডার' : 'Cart & Order'}
              </button>
            )}
          </nav>

          {/* Mobile Header Actions matching Smart_Gadget_BD___Mobile_View.html */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center rounded-full bg-light-primary p-0.5"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                onClick={() => onLangChange('bn')}
                className={`px-2 py-0.5 rounded-full text-label-sm font-label whitespace-nowrap cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2 py-0.5 rounded-full text-label-sm font-label whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                EN
              </button>
            </div>
            {onOpenImageSearch && (
              <button
                type="button"
                onClick={onOpenImageSearch}
                aria-label={lang === 'bn' ? 'ছবি দিয়ে খুঁজুন' : 'Search by photo'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary cursor-pointer"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-brand-orange" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4 text-light-primary" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant cursor-pointer"
              aria-label={
                isAdminLoggedIn
                  ? lang === 'bn'
                    ? 'এডমিন প্যানেল'
                    : 'Admin Panel'
                  : lang === 'bn'
                    ? 'এডমিন লগইন'
                    : 'Admin Login'
              }
            >
              <Shield
                className={`w-4 h-4 ${isAdminLoggedIn ? 'text-brand-orange' : 'text-light-primary'}`}
                aria-hidden="true"
              />
            </button>
            {isAdminLoggedIn && (
              <button
                type="button"
                onClick={onAdminLogout}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-secondary text-light-on-secondary cursor-pointer"
                aria-label={lang === 'bn' ? 'এডমিন লগআউট' : 'Admin Logout'}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              data-cart-target="mobile"
              onClick={() =>
                activePage !== 'cart' && onOpenCartDrawer ? onOpenCartDrawer() : onNavigate('cart')
              }
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant cursor-pointer"
              aria-label="Cart"
            >
              {cartPulseKey > 0 && (
                <span
                  key={`m-ripple-${cartPulseKey}`}
                  aria-hidden="true"
                  className="animate-cart-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-brand-orange"
                />
              )}
              <span
                key={`m-catch-${cartPulseKey}`}
                className={cartPulseKey > 0 ? 'animate-cart-catch inline-flex' : 'inline-flex'}
              >
                <ShoppingBag className="w-4 h-4 text-light-primary" aria-hidden="true" />
              </span>
              <span
                key={`m-cart-${cartCount}`}
                className="animate-badge-pop absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[11px] leading-none tabular-nums"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
