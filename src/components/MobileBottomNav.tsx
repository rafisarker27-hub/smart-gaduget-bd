import { Heart, Home, LayoutGrid, PackageSearch, ShoppingBag } from 'lucide-react';
import { Lang, PageRoute } from '../types';

interface MobileBottomNavProps {
  lang: Lang;
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenCartDrawer?: () => void;
  onOpenWishlist?: () => void;
  cartCount: number;
  wishlistCount?: number;
}

export function MobileBottomNav({
  lang,
  activePage,
  onNavigate,
  onOpenCartDrawer,
  onOpenWishlist,
  cartCount,
  wishlistCount = 0,
}: MobileBottomNavProps) {
  const navItems: Array<{
    key: string;
    page?: PageRoute;
    labelBn: string;
    labelEn: string;
    icon: typeof Home;
    action?: 'wishlist' | 'cart';
  }> = [
    { key: 'home', page: 'home', labelBn: 'হোম', labelEn: 'Home', icon: Home },
    { key: 'catalog', page: 'catalog', labelBn: 'ক্যাটাগরি', labelEn: 'Catalog', icon: LayoutGrid },
    { key: 'track', page: 'track', labelBn: 'ট্র্যাক', labelEn: 'Track', icon: PackageSearch },
    { key: 'wishlist', labelBn: 'পছন্দ', labelEn: 'Saved', icon: Heart, action: 'wishlist' },
    { key: 'cart', page: 'cart', labelBn: 'কার্ট', labelEn: 'Cart', icon: ShoppingBag, action: 'cart' },
  ];

  return (
    <nav
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-2 flex items-center justify-around"
      aria-label="Mobile Navigation"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.page ? activePage === item.page : false;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              if (item.action === 'wishlist' && onOpenWishlist) {
                onOpenWishlist();
              } else if (item.action === 'cart' && activePage !== 'cart' && onOpenCartDrawer) {
                onOpenCartDrawer();
              } else if (item.page) {
                onNavigate(item.page);
              }
            }}
            className={`relative flex flex-col items-center gap-0.5 min-w-[52px] py-0.5 cursor-pointer transition-colors ${
              isActive ? 'text-light-primary' : 'text-light-on-surface-variant'
            }`}
          >
            <Icon
              className="w-5 h-5"
              strokeWidth={isActive ? 2.4 : 1.8}
              fill={
                isActive && item.key === 'home'
                  ? 'currentColor'
                  : item.key === 'wishlist' && wishlistCount > 0
                    ? '#9d4300'
                    : 'none'
              }
              aria-hidden="true"
            />
            {item.key === 'cart' && cartCount > 0 && (
              <span className="absolute -top-0.5 right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary text-[10px] font-semibold leading-none tabular-nums">
                {cartCount}
              </span>
            )}
            {item.key === 'wishlist' && wishlistCount > 0 && (
              <span className="absolute -top-0.5 right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary text-[10px] font-semibold leading-none tabular-nums">
                {wishlistCount}
              </span>
            )}
            <span className="font-label text-label-sm whitespace-nowrap">
              {lang === 'bn' ? item.labelBn : item.labelEn}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
