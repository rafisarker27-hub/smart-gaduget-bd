import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Sparkles, Trash2, Truck, X } from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import { CartItem, Lang, Product, StoreSettings } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  lang: Lang;
  cart: CartItem[];
  products?: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onAddProduct?: (product: Product) => void;
  onCheckout: () => void;
  onBrowseCatalog: () => void;
}

export function CartDrawer({
  open,
  lang,
  cart,
  products = [],
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onAddProduct,
  onCheckout,
  onBrowseCatalog,
}: CartDrawerProps) {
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

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const freeThreshold =
    typeof settings.freeDeliveryThreshold === 'number' ? settings.freeDeliveryThreshold : 3000;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const freeProgressPct =
    freeThreshold > 0 ? Math.min(100, Math.round((subtotal / freeThreshold) * 100)) : 0;
  const cartIds = new Set(cart.map((c) => c.id));
  const addOnSuggestions = products
    .filter((p) => p.inStock && !cartIds.has(p.id) && p.price <= 1200)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'শপিং কার্ট' : 'Shopping Cart'}
    >
      {/* Dimmed Blur Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop-fade absolute inset-0 bg-light-primary/45 backdrop-blur-xs"
      />

      {/* Slide-in Panel */}
      <aside className="animate-drawer-slide-in relative z-10 w-full max-w-md h-full bg-light-surface-container-lowest shadow-2xl border-l border-light-outline-variant flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary shrink-0">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface leading-tight">
                {lang === 'bn' ? 'শপিং কার্ট' : 'Shopping Cart'}
              </h2>
              <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {lang === 'bn'
                  ? `${formatCount(totalCount, 'bn')}টি পণ্য নির্বাচিত`
                  : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} selected`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'কার্ট বন্ধ করুন' : 'Close cart'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy text-light-on-surface transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Free Delivery Progress Bar */}
        <div className="px-5 py-3 bg-light-surface-container/70 border-b border-light-outline-variant flex flex-col gap-2">
          <div className="flex items-center gap-2 text-label-sm font-label text-light-primary">
            {freeThreshold > 0 && remainingForFree === 0 && cart.length > 0 ? (
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            ) : (
              <Truck className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {freeThreshold > 0 && remainingForFree === 0 && cart.length > 0
                ? lang === 'bn'
                  ? 'অভিনন্দন! ফ্রি ডেলিভারি আনলক হয়েছে'
                  : 'Congrats! Free delivery unlocked'
                : freeThreshold > 0
                  ? lang === 'bn'
                    ? `আর ${formatCurrency(remainingForFree, 'bn')} যোগ করলে ফ্রি ডেলিভারি!`
                    : `Add ${formatCurrency(remainingForFree, 'en')} more for FREE delivery!`
                  : lang === 'bn'
                    ? `ডেলিভারি: ঢাকায় ${formatCurrency(settings.deliveryInsideDhaka, 'bn')} · বাইরে ${formatCurrency(settings.deliveryOutsideDhaka, 'bn')}`
                    : `Delivery: Dhaka ${formatCurrency(settings.deliveryInsideDhaka, 'en')} · Outside ${formatCurrency(settings.deliveryOutsideDhaka, 'en')}`}
            </span>
          </div>
          {freeThreshold > 0 && (
            <div className="h-1.5 w-full rounded-full bg-light-outline-variant/50 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  remainingForFree === 0 && cart.length > 0 ? 'bg-success' : 'bg-brand-orange'
                }`}
                style={{ width: `${freeProgressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Scrollable Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-12">
              <div className="w-16 h-16 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn' ? 'আপনার কার্টটি খালি' : 'Your cart is empty'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-[260px]">
                  {lang === 'bn'
                    ? 'পছন্দের স্মার্ট গ্যাজেট কার্টে যোগ করলে এখানে দেখা যাবে।'
                    : 'Add your favorite gadgets to the cart and see them right here.'}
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
                <span>{lang === 'bn' ? 'পণ্য ব্রাউজ করুন' : 'Browse Gadgets'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            cart.map((item, idx) => {
              const rowKey = item.cartKey || String(item.id);
              const metaLabel = [
                lang === 'bn' ? item.colorBn : item.colorEn,
                lang === 'bn' ? item.variantLabelBn : item.variantLabelEn,
              ]
                .filter(Boolean)
                .join(' · ');
              return (
              <div
                key={rowKey}
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                className="animate-slide-left p-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy/50 transition-colors flex items-center gap-3"
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0 border border-light-outline-variant/60">
                  <SafeImage
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-title text-label-lg text-light-on-surface truncate">
                        {item.name}
                      </h3>
                      <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                        {metaLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(rowKey)}
                      aria-label={lang === 'bn' ? `${item.name} মুছুন` : `Remove ${item.name}`}
                      className="p-1 rounded-md text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-low">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQty(rowKey, -1)}
                        className="px-2 py-1 text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="px-2.5 py-1 font-title text-label-md tabular-nums min-w-[28px] text-center">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQty(rowKey, 1)}
                        className="px-2 py-1 text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="font-title text-title-md text-light-primary tabular-nums whitespace-nowrap">
                      {formatCurrency(item.price * item.qty, lang)}
                    </span>
                  </div>
                </div>
              </div>
              );
            })
          )}

          {/* Smart Low-Cost Add-On Upsells */}
          {cart.length > 0 && onAddProduct && addOnSuggestions.length > 0 && (
            <div className="mt-2 pt-3 border-t border-dashed border-light-outline-variant flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5 font-label text-label-sm text-light-primary">
                <Sparkles className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                <span>{lang === 'bn' ? 'সাথে নিতে পারেন (স্মার্ট অ্যাড-অন)' : 'Quick Add-Ons'}</span>
              </div>
              <div className="flex flex-col gap-2">
                {addOnSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low/60"
                  >
                    <SafeImage
                      src={prod.img}
                      alt={prod.name}
                      className="w-10 h-10 rounded-md object-cover shrink-0 bg-light-surface"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-label-sm text-light-on-surface truncate">
                        {prod.name}
                      </p>
                      <p className="font-label text-label-sm text-light-primary tabular-nums">
                        {formatCurrency(prod.price, lang)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddProduct(prod)}
                      className="px-2.5 py-1 rounded-md bg-light-primary text-light-on-primary font-label text-[11px] hover:bg-light-primary-container cursor-pointer shrink-0"
                    >
                      {lang === 'bn' ? '+ যোগ' : '+ Add'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {cart.length > 0 && (
          <div className="px-5 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn' ? 'সাবটোটাল (ডেলিভারি ছাড়া)' : 'Subtotal (excl. delivery)'}
              </span>
              <span className="font-headline text-title-lg text-light-primary tabular-nums">
                {formatCurrency(subtotal, lang)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="btn-shimmer arrow-slide-group w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer shadow-md"
            >
              <span>{lang === 'bn' ? 'অর্ডার সম্পন্ন করুন' : 'Proceed to Checkout'}</span>
              <ArrowRight className="arrow-slide-icon w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              {lang === 'bn' ? 'শপিং চালিয়ে যান' : 'Continue Shopping'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
