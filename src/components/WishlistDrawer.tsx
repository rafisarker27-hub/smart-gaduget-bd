import { useEffect } from 'react';
import { ArrowRight, Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import { Lang, Product } from '../types';
import { SafeImage } from './SafeImage';

interface WishlistDrawerProps {
  open: boolean;
  lang: Lang;
  items: Product[];
  onClose: () => void;
  onRemove: (productId: number) => void;
  onClearAll: () => void;
  onMoveToCart: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
  onBrowseCatalog: () => void;
}

export function WishlistDrawer({
  open,
  lang,
  items,
  onClose,
  onRemove,
  onClearAll,
  onMoveToCart,
  onOpenProduct,
  onBrowseCatalog,
}: WishlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'পছন্দের তালিকা' : 'Wishlist'}
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop-fade absolute inset-0 bg-light-primary/45 backdrop-blur-xs"
      />

      <aside className="animate-drawer-slide-in relative z-10 w-full max-w-md h-full bg-light-surface-container-lowest shadow-2xl border-l border-light-outline-variant flex flex-col">
        <div className="px-5 py-4 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-secondary text-light-on-secondary shrink-0">
              <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface leading-tight">
                {lang === 'bn' ? 'পছন্দের তালিকা' : 'Wishlist'}
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {lang === 'bn'
                  ? `${formatCount(items.length, 'bn')}টি পণ্য সেভ করা আছে`
                  : `${items.length} saved ${items.length === 1 ? 'item' : 'items'}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close wishlist'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy text-light-on-surface transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-12">
              <div className="w-16 h-16 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-secondary">
                <Heart className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn' ? 'পছন্দের তালিকা খালি' : 'Your wishlist is empty'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-[260px]">
                  {lang === 'bn'
                    ? 'যে কোনো পণ্যের হার্ট আইকনে ক্লিক করে এখানে সেভ করে রাখুন।'
                    : 'Tap the heart icon on any product to save it for later.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>{lang === 'bn' ? 'পণ্য দেখুন' : 'Browse Products'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            items.map((product, idx) => (
              <div
                key={product.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}
                className="animate-slide-left p-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy/50 transition-colors flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProduct(product);
                  }}
                  className="w-16 h-16 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0 border border-light-outline-variant/60 cursor-pointer"
                >
                  <SafeImage
                    src={product.img}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(product);
                      }}
                      className="text-left font-title text-label-lg text-light-on-surface hover:text-light-primary truncate cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={lang === 'bn' ? 'মুছে ফেলুন' : 'Remove'}
                      className="p-1 rounded-md text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      {formatCurrency(product.price, lang)}
                    </span>
                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => onMoveToCart(product)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-label text-label-sm transition-colors ${
                        product.inStock
                          ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                          : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {product.inStock
                          ? lang === 'bn'
                            ? 'কার্টে যোগ'
                            : 'Add to Cart'
                          : lang === 'bn'
                            ? 'স্টক শেষ'
                            : 'Out of Stock'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="px-5 py-3.5 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClearAll}
              className="font-label text-label-md text-light-error hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সব মুছে ফেলুন' : 'Clear all'}
            </button>
            <button
              type="button"
              onClick={() => {
                items.forEach((p) => {
                  if (p.inStock) onMoveToCart(p);
                });
                onClose();
              }}
              className="btn-shimmer inline-flex items-center gap-2 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'সবগুলো কার্টে যোগ' : 'Move All to Cart'}</span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
