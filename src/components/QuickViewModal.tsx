import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  X,
} from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import { Lang, Product, ProductColorOption, ProductVariantOption, StoreSettings } from '../types';
import {
  buildWhatsAppOrderUrl,
  getProductVariantGroupLabel,
  getProductVariants,
} from '../utils/productVariants';
import { ZoomableImage } from './ZoomableImage';

interface QuickViewModalProps {
  product: Product | null;
  lang: Lang;
  settings: StoreSettings;
  isWishlisted?: boolean;
  isCompared?: boolean;
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    qty: number,
    color: ProductColorOption,
    sourceEl?: HTMLElement | null,
    variant?: ProductVariantOption | null
  ) => void;
  onViewDetails: (product: Product) => void;
}

export function QuickViewModal({
  product,
  lang,
  settings,
  isWishlisted = false,
  isCompared = false,
  onToggleWishlist,
  onToggleCompare,
  onClose,
  onAddToCart,
  onViewDetails,
}: QuickViewModalProps) {
  const [selectedColorId, setSelectedColorId] = useState<string>('default');
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

  const variants = useMemo(() => (product ? getProductVariants(product) : []), [product]);
  const variantLabel = useMemo(
    () => (product ? getProductVariantGroupLabel(product) : null),
    [product]
  );

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(product.colors[0]?.id || 'default');
    const nextVariants = getProductVariants(product);
    setSelectedVariantId(nextVariants[0]?.id || '');
    setQty(1);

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
  }, [product, onClose]);

  if (!product) return null;

  const defaultColor: ProductColorOption = product.colors[0] || {
    id: 'default',
    labelBn: 'স্ট্যান্ডার্ড',
    labelEn: 'Standard',
  };
  const selectedColor =
    product.colors.find((c) => c.id === selectedColorId) || defaultColor;
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const effectivePrice = product.price + (selectedVariant?.priceDelta || 0);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const whatsappUrl = buildWhatsAppOrderUrl(
    settings,
    product,
    qty,
    effectivePrice,
    lang === 'bn' ? selectedColor.labelBn : selectedColor.labelEn,
    selectedVariant ? (lang === 'bn' ? selectedVariant.labelBn : selectedVariant.labelEn) : undefined,
    lang
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="animate-backdrop-fade absolute inset-0 bg-light-primary/50 backdrop-blur-xs"
      />

      <div className="animate-drawer-in relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-2xl grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close quick view'}
          className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant hover:border-brand-navy text-light-on-surface shadow-sm cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Image Column */}
        <div
          data-quickview-media
          className="md:col-span-6 p-5 bg-light-surface-container-low flex items-center justify-center relative"
        >
          <ZoomableImage
            src={product.img}
            alt={product.name}
            zoomScale={1.75}
            lang={lang}
            wrapperClassName="w-full max-w-[320px] aspect-square rounded-xl bg-light-surface-container-lowest shadow-sm border border-light-outline-variant/60"
            className="w-full h-full object-cover"
          />
          {product.badgeBn && (
            <span
              className={`pointer-events-none absolute top-7 left-7 px-2.5 py-0.5 rounded-full font-label text-label-sm shadow-xs ${
                product.badgeTone === 'primary'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-secondary text-light-on-secondary'
              }`}
            >
              {lang === 'bn' ? product.badgeBn : product.badgeEn}
            </span>
          )}
        </div>

        {/* Info Column */}
        <div className="md:col-span-6 p-5 md:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {lang === 'bn' ? product.categoryLabelBn : product.categoryLabelEn}
              </span>
              <span aria-hidden="true" className="text-light-outline-variant">•</span>
              <span
                className={`font-label text-label-sm ${
                  product.inStock ? 'text-success' : 'text-light-error'
                }`}
              >
                {product.inStock
                  ? lang === 'bn'
                    ? 'স্টকে আছে'
                    : 'In Stock'
                  : lang === 'bn'
                    ? 'স্টক শেষ'
                    : 'Out of Stock'}
              </span>
            </div>

            <h2 className="font-headline text-headline-md text-light-on-surface leading-snug">
              {product.detailTitle}
            </h2>

            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {formatCurrency(effectivePrice, lang)}
              </span>
              {product.originalPrice && (
                <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                  {formatCurrency(product.originalPrice + (selectedVariant?.priceDelta || 0), lang)}
                </span>
              )}
              {discountPct !== null && (
                <span className="badge-gradient-live px-2.5 py-0.5 rounded-full text-light-on-secondary font-label text-label-sm">
                  {lang === 'bn'
                    ? `${formatCount(discountPct, 'bn')}% ছাড়`
                    : `${discountPct}% OFF`}
                </span>
              )}
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
              {lang === 'bn' ? product.shortDescBn : product.shortDescEn}
            </p>

            {/* Color Selection */}
            {product.colors.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">
                  {lang === 'bn' ? 'রঙ নির্বাচন করুন:' : 'Select Color:'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = color.id === selectedColor.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColorId(color.id)}
                        className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary border border-light-primary'
                            : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-brand-navy'
                        }`}
                      >
                        {lang === 'bn' ? color.labelBn : color.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variant / Storage / Pack Selection */}
            {variants.length > 0 && variantLabel && (
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface">
                  {lang === 'bn' ? variantLabel.bn : variantLabel.en}
                </span>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`px-3 py-1.5 rounded-md font-label text-label-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-brand-orange text-white border border-brand-orange'
                            : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-brand-navy'
                        }`}
                      >
                        {lang === 'bn' ? variant.labelBn : variant.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-lowest shrink-0">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  className="px-3 py-2.5 text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="px-3 py-2.5 font-title text-label-lg tabular-nums min-w-[34px] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((prev) => prev + 1)}
                  className="px-3 py-2.5 text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={(e) => {
                  const media = document.querySelector<HTMLElement>('[data-quickview-media]');
                  onAddToCart(product, qty, selectedColor, media || e.currentTarget, selectedVariant);
                  onClose();
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-label text-label-lg transition-colors ${
                  product.inStock
                    ? 'btn-shimmer bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                    : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                }`}
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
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

            <div className="flex items-center gap-2">
              {onToggleWishlist && (
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border font-label text-label-sm cursor-pointer transition-colors ${
                    isWishlisted
                      ? 'border-light-secondary bg-light-secondary/10 text-light-secondary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{lang === 'bn' ? (isWishlisted ? 'সেভ করা আছে' : 'পছন্দ') : isWishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              )}
              {onToggleCompare && (
                <button
                  type="button"
                  onClick={() => onToggleCompare(product)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border font-label text-label-sm cursor-pointer transition-colors ${
                    isCompared
                      ? 'border-brand-sky bg-brand-sky/10 text-light-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-navy'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'তুলনা' : 'Compare'}</span>
                </button>
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-success/40 bg-success/10 text-success hover:bg-success hover:text-white font-label text-label-sm transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onViewDetails(product);
              }}
              className="arrow-slide-group w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-md text-light-primary transition-colors cursor-pointer"
            >
              <span>{lang === 'bn' ? 'সম্পূর্ণ বিবরণ দেখুন' : 'View Full Details'}</span>
              <ArrowRight className="arrow-slide-icon w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
