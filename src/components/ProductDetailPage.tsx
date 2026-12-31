import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import {
  FilterCategory,
  Lang,
  Product,
  ProductColorOption,
  ProductVariantOption,
  ReviewRecord,
  StoreSettings,
} from '../types';
import { getProductGallery } from '../utils/productGallery';
import {
  buildMessengerOrderUrl,
  buildWhatsAppOrderUrl,
  getProductVariantGroupLabel,
  getProductVariants,
} from '../utils/productVariants';
import { TiltGlowCard } from './TiltGlowCard';
import { ZoomableImage } from './ZoomableImage';

interface ProductDetailPageProps {
  lang: Lang;
  products: Product[];
  product: Product;
  settings: StoreSettings;
  isWishlisted?: boolean;
  isCompared?: boolean;
  recentlyViewedProducts?: Product[];
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  onNavigateHome: () => void;
  onOpenCatalog: (category?: FilterCategory) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    qty: number,
    color: ProductColorOption,
    sourceEl?: HTMLElement | null,
    variant?: ProductVariantOption | null
  ) => void;
  onOrderNow: (
    product: Product,
    qty: number,
    color: ProductColorOption,
    variant?: ProductVariantOption | null
  ) => void;
}

export function ProductDetailPage({
  lang,
  products,
  product,
  settings,
  isWishlisted = false,
  isCompared = false,
  recentlyViewedProducts = [],
  onToggleWishlist,
  onToggleCompare,
  onNavigateHome,
  onOpenCatalog,
  onOpenProduct,
  onAddToCart,
  onOrderNow,
}: ProductDetailPageProps) {
  const defaultColor: ProductColorOption = product.colors[0] || {
    id: 'default',
    labelBn: 'স্ট্যান্ডার্ড',
    labelEn: 'Standard',
  };
  const [selectedColorId, setSelectedColorId] = useState(defaultColor.id);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [qty, setQty] = useState(1);

  // Customer reviews state
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Gallery & Back-in-stock alert state
  const gallery = useMemo(() => getProductGallery(product), [product]);
  const [activeImage, setActiveImage] = useState(product.img);
  const [restockContact, setRestockContact] = useState('');
  const [restockMsg, setRestockMsg] = useState('');
  const [restockSubmitting, setRestockSubmitting] = useState(false);

  const variants = useMemo(() => getProductVariants(product), [product]);
  const variantGroupLabel = useMemo(() => getProductVariantGroupLabel(product), [product]);

  useEffect(() => {
    setSelectedColorId(product.colors[0]?.id || 'default');
    const nextVariants = getProductVariants(product);
    setSelectedVariantId(nextVariants[0]?.id || '');
    setActiveImage(product.img);
    setRestockMsg('');
    setQty(1);
    setReviewError('');
  }, [product]);

  useEffect(() => {
    let active = true;
    setReviewLoading(true);
    fetch(`/api/products/${product.id}/reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reviews?: ReviewRecord[]; averageRating?: number } | null) => {
        if (!active || !data) return;
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setAvgRating(typeof data.averageRating === 'number' ? data.averageRating : 0);
      })
      .catch(() => {
        // Ignore network errors cleanly
      })
      .finally(() => {
        if (active) setReviewLoading(false);
      });
    return () => {
      active = false;
    };
  }, [product.id]);

  const selectedColor =
    product.colors.find((c) => c.id === selectedColorId) || defaultColor;
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const effectivePrice = product.price + (selectedVariant?.priceDelta || 0);
  const effectiveOriginalPrice = product.originalPrice
    ? product.originalPrice + (selectedVariant?.priceDelta || 0)
    : undefined;

  const discountPct =
    effectiveOriginalPrice && effectiveOriginalPrice > effectivePrice
      ? Math.round(((effectiveOriginalPrice - effectivePrice) / effectiveOriginalPrice) * 100)
      : null;

  const relatedProducts = useMemo(() => {
    const sameSub = products.filter((p) => p.id !== product.id && p.subCat === product.subCat);
    const sameCat = products.filter(
      (p) => p.id !== product.id && p.subCat !== product.subCat && p.cat === product.cat
    );
    const combined = [...sameSub, ...sameCat];
    if (combined.length >= 4) return combined.slice(0, 4);
    const others = products.filter(
      (p) => p.id !== product.id && !combined.some((c) => c.id === p.id)
    );
    return [...combined, ...others].slice(0, 4);
  }, [product, products]);

  const recentOther = useMemo(
    () => recentlyViewedProducts.filter((p) => p.id !== product.id).slice(0, 6),
    [recentlyViewedProducts, product.id]
  );

  const whatsappUrl = buildWhatsAppOrderUrl(
    settings,
    product,
    qty,
    effectivePrice,
    lang === 'bn' ? selectedColor.labelBn : selectedColor.labelEn,
    selectedVariant ? (lang === 'bn' ? selectedVariant.labelBn : selectedVariant.labelEn) : undefined,
    lang
  );
  const messengerUrl = buildMessengerOrderUrl(settings);

  const handleSubmitReview = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!authorName.trim() || comment.trim().length < 3) {
      setReviewError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার নাম ও সংক্ষিপ্ত মতামত লিখুন।'
          : 'Please enter your name and a short review.'
      );
      return;
    }
    setReviewError('');
    setReviewSubmitting(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      const data = (await res.json()) as ReviewRecord & { error?: string };
      if (!res.ok || !data.id) {
        setReviewError(data.error || 'Could not submit review');
        return;
      }
      setReviews((prev) => {
        const next = [data, ...prev];
        const nextAvg = next.reduce((s, r) => s + r.rating, 0) / next.length;
        setAvgRating(Number(nextAvg.toFixed(1)));
        return next;
      });
      setAuthorName('');
      setComment('');
      setRating(5);
    } catch {
      setReviewError(lang === 'bn' ? 'রিভিউ পাঠানো যায়নি।' : 'Could not submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-12 flex flex-col gap-10">
      {/* Breadcrumb */}
      <nav
        className="animate-slide-down flex flex-wrap items-center gap-2 text-body-md text-light-on-surface-variant"
        aria-label="Breadcrumb"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="hover:text-light-primary cursor-pointer"
        >
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onOpenCatalog(product.cat)}
          className="hover:text-light-primary cursor-pointer"
        >
          {lang === 'bn' ? product.categoryLabelBn : product.categoryLabelEn}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-light-on-surface font-title">{product.name}</span>
      </nav>

      {/* Product Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div
          key={`img-${product.id}`}
          data-product-hero-media
          className="animate-slide-right hero-frame-glow lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col items-center justify-center gap-4 lg:sticky lg:top-24"
        >
          <ZoomableImage
            src={activeImage}
            alt={product.name}
            zoomScale={2.2}
            lang={lang}
            enableLightbox
            showHintBadge
            wrapperClassName="w-full max-w-md aspect-square rounded-lg bg-light-surface-container-low"
            className="w-full h-full object-cover"
          />
          {gallery.length > 1 && (
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              {gallery.map((imgUrl, idx) => {
                const isSelected = imgUrl === activeImage;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`View image ${idx + 1}`}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-light-surface-container-low ${
                      isSelected
                        ? 'border-brand-orange scale-105 shadow-sm'
                        : 'border-light-outline-variant opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} angle ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div key={`info-${product.id}`} className="animate-slide-left lg:col-span-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full border font-label text-label-md ${
                product.inStock
                  ? typeof product.stockQty === 'number' && product.stockQty <= 5
                    ? 'bg-brand-orange/10 text-light-secondary border-brand-orange/40'
                    : 'bg-light-surface-container-low text-success border-light-outline-variant'
                  : 'bg-light-error-container text-light-error border-light-error/30'
              }`}
            >
              {product.inStock
                ? typeof product.stockQty === 'number' && product.stockQty <= 5
                  ? lang === 'bn'
                    ? `মাত্র ${formatCount(product.stockQty, 'bn')}টি বাকি`
                    : `Only ${product.stockQty} left`
                  : lang === 'bn'
                    ? `স্টকে আছে (${formatCount(product.stockQty ?? 15, 'bn')})`
                    : `In Stock (${product.stockQty ?? 15})`
                : lang === 'bn'
                  ? 'স্টক শেষ'
                  : 'Out of Stock'}
            </span>
            <span className="font-mono text-mono-md text-light-on-surface-variant">
              SKU: {product.sku}
            </span>
            {reviews.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-orange/10 text-light-secondary font-label text-label-sm">
                <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span className="tabular-nums">
                  {avgRating} ({formatCount(reviews.length, lang)})
                </span>
              </span>
            )}
          </div>

          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            {product.detailTitle}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              {formatCurrency(effectivePrice, lang)}
            </span>
            {effectiveOriginalPrice && (
              <span className="font-body text-body-lg text-light-on-surface-variant line-through tabular-nums">
                {formatCurrency(effectiveOriginalPrice, lang)}
              </span>
            )}
            {discountPct !== null && (
              <span className="px-2.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm">
                {lang === 'bn'
                  ? `${formatCount(discountPct, 'bn')}% ছাড়`
                  : `${discountPct}% OFF`}
              </span>
            )}
          </div>

          <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
            {lang === 'bn' ? product.fullDescBn : product.fullDescEn}
          </p>

          {/* Color Options */}
          {product.colors.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-light-on-surface">
                {lang === 'bn' ? 'রঙ নির্বাচন করুন:' : 'Select Color:'}
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((color) => {
                  const active = color.id === selectedColor.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColorId(color.id)}
                      className={`px-4 py-2 rounded-md bg-light-surface-container-lowest font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'border-2 border-light-primary text-light-primary'
                          : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                      }`}
                    >
                      {lang === 'bn' ? color.labelBn : color.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Variant / Storage / Pack Options */}
          {variants.length > 0 && variantGroupLabel && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-light-on-surface">
                {lang === 'bn' ? variantGroupLabel.bn : variantGroupLabel.en}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-4 py-2 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-brand-orange text-white border border-brand-orange shadow-xs'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:border-brand-navy'
                      }`}
                    >
                      <span>{lang === 'bn' ? variant.labelBn : variant.labelEn}</span>
                      {variant.priceDelta > 0 && (
                        <span className={`ml-1.5 text-[11px] tabular-nums ${active ? 'text-white/90' : 'text-light-on-surface-variant'}`}>
                          (+{formatCurrency(variant.priceDelta, lang)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Main Cart Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center border border-light-outline-variant rounded-md bg-light-surface-container-lowest">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                className="px-3.5 py-2.5 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-4 py-2.5 font-title text-title-md tabular-nums min-w-[44px] text-center">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((prev) => prev + 1)}
                className="px-3.5 py-2.5 text-light-on-surface hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={(e) => {
                const heroMedia = document.querySelector<HTMLElement>('[data-product-hero-media]');
                onAddToCart(product, qty, selectedColor, heroMedia || e.currentTarget, selectedVariant);
              }}
              className={`flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                product.inStock
                  ? 'btn-shimmer bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                  : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
              }`}
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span>
                {product.inStock
                  ? lang === 'bn'
                    ? 'কার্টে যোগ করুন'
                    : 'Add to Cart'
                  : lang === 'bn'
                    ? 'স্টক শেষ'
                    : 'Out of Stock'}
              </span>
            </button>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onOrderNow(product, qty, selectedColor, selectedVariant)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md font-label text-label-lg transition-opacity duration-state-change ${
                product.inStock
                  ? 'btn-shimmer bg-light-secondary text-light-on-secondary hover:opacity-90 cursor-pointer'
                  : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
              }`}
            >
              {lang === 'bn' ? 'এখনই অর্ডার করুন' : 'Order Now'}
            </button>
          </div>

          {/* Back-in-Stock Notify Form when out of stock */}
          {!product.inStock && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!restockContact.trim()) return;
                setRestockSubmitting(true);
                setRestockMsg('');
                try {
                  const res = await fetch('/api/restock-alerts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: product.id, contact: restockContact.trim() }),
                  });
                  const data = (await res.json()) as { error?: string };
                  if (!res.ok) {
                    setRestockMsg(data.error || 'Could not save alert');
                    return;
                  }
                  setRestockContact('');
                  setRestockMsg(
                    lang === 'bn'
                      ? 'ধন্যবাদ! স্টকে এলে আপনাকে জানানো হবে।'
                      : 'Saved! We will notify you when back in stock.'
                  );
                } catch {
                  setRestockMsg(lang === 'bn' ? 'সার্ভারে সমস্যা হয়েছে।' : 'Could not reach server.');
                } finally {
                  setRestockSubmitting(false);
                }
              }}
              className="rounded-lg border border-dashed border-brand-orange/60 bg-brand-orange/5 p-3.5 flex flex-col gap-2"
            >
              <div className="flex items-center gap-1.5 font-label text-label-md text-light-on-surface">
                <Bell className="w-4 h-4 text-brand-orange" aria-hidden="true" />
                <span>{lang === 'bn' ? 'স্টকে এলে আমাকে জানান' : 'Notify Me When Back in Stock'}</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={restockContact}
                  onChange={(e) => setRestockContact(e.target.value)}
                  placeholder={lang === 'bn' ? 'মোবাইল নম্বর বা ইমেইল' : 'Phone number or email'}
                  className="flex-1 min-w-0 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={restockSubmitting}
                  className="px-4 py-2 rounded-md bg-light-primary text-white font-label text-label-sm cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  {lang === 'bn' ? 'সেভ করুন' : 'Notify Me'}
                </button>
              </div>
              {restockMsg && (
                <p className="font-body text-label-sm text-success">{restockMsg}</p>
              )}
            </form>
          )}

          {/* Direct WhatsApp / Messenger / Wishlist / Compare Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-success/40 bg-success/10 text-success hover:bg-success hover:text-white font-label text-label-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}</span>
            </a>
            <a
              href={messengerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-brand-sky/40 bg-brand-sky/10 text-light-primary hover:bg-brand-sky hover:text-white font-label text-label-sm transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'মেসেঞ্জার' : 'Messenger'}</span>
            </a>
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border font-label text-label-sm cursor-pointer transition-colors ${
                  isWishlisted
                    ? 'border-light-secondary bg-light-secondary text-white'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{lang === 'bn' ? (isWishlisted ? 'সেভড' : 'পছন্দ') : isWishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            )}
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border font-label text-label-sm cursor-pointer transition-colors ${
                  isCompared
                    ? 'border-brand-sky bg-brand-sky text-white'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-navy'
                }`}
              >
                <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'bn' ? 'তুলনা' : 'Compare'}</span>
              </button>
            )}
          </div>

          {/* Spec Highlights */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.specs.map((spec) => (
              <div key={spec.labelEn} className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {lang === 'bn' ? spec.labelBn : spec.labelEn}
                </span>
                <span className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn' ? spec.valueBn : spec.valueEn}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews & Ratings */}
      <section className="pt-6 border-t border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn' ? 'কাস্টমার রিভিউ দিন' : 'Write a Review'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'bn'
                ? 'এই পণ্য সম্পর্কে আপনার অভিজ্ঞতা শেয়ার করুন।'
                : 'Share your honest experience with this product.'}
            </p>
          </div>
          <form onSubmit={handleSubmitReview} className="flex flex-col gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} star rating`}
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'text-brand-orange fill-brand-orange'
                        : 'text-light-outline-variant'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-2 font-label text-label-md text-light-on-surface tabular-nums">
                {formatCount(rating, lang)}/5
              </span>
            </div>
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 text-body-md focus:border-light-primary focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                lang === 'bn' ? 'পণ্যটির মান ও ব্যবহারের অভিজ্ঞতা লিখুন...' : 'Write your review...'
              }
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2 text-body-md focus:border-light-primary focus:outline-none resize-none"
            />
            {reviewError && (
              <p className="font-body text-label-sm text-light-error">{reviewError}</p>
            )}
            <button
              type="submit"
              disabled={reviewSubmitting}
              className="btn-shimmer self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              <span>
                {reviewSubmitting
                  ? lang === 'bn'
                    ? 'জমা হচ্ছে...'
                    : 'Submitting...'
                  : lang === 'bn'
                    ? 'রিভিউ জমা দিন'
                    : 'Submit Review'}
              </span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {lang === 'bn'
                  ? `কাস্টমার মতামত (${formatCount(reviews.length, 'bn')})`
                  : `Customer Reviews (${reviews.length})`}
              </h2>
              <span className="heading-accent-bar" aria-hidden="true" />
            </div>
            {reviews.length > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant">
                <Star className="w-4 h-4 text-brand-orange fill-brand-orange" aria-hidden="true" />
                <span className="font-title text-title-md tabular-nums">{avgRating}</span>
                <span className="font-body text-label-sm text-light-on-surface-variant">/ 5</span>
              </div>
            )}
          </div>

          {reviewLoading ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'bn' ? 'রিভিউ লোড হচ্ছে...' : 'Loading reviews...'}
            </p>
          ) : reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-light-outline-variant p-8 text-center text-light-on-surface-variant font-body text-body-md">
              {lang === 'bn'
                ? 'এই পণ্যে এখনো কোনো রিভিউ নেই। আপনিই প্রথম রিভিউ দিন!'
                : 'No reviews yet for this product. Be the first to share your thoughts!'}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-on-surface">
                      {rev.authorName}
                    </span>
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      {new Date(rev.createdAt).toLocaleDateString(
                        lang === 'bn' ? 'bn-BD' : 'en-US'
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? 'text-brand-orange fill-brand-orange'
                            : 'text-light-outline-variant'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Products (Same Category First) */}
      <section className="pt-6 border-t border-light-outline-variant flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn' ? 'এই ধরনের আরও পণ্য' : 'Related Products'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => onOpenCatalog(product.cat)}
            className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'সব দেখুন' : 'View all'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {relatedProducts.map((rel, idx) => (
            <div
              key={rel.id}
              style={{ animationDelay: `${idx * 55}ms` }}
              className="animate-slide-up h-full"
            >
              <TiltGlowCard maxTilt={6} className="h-full rounded-lg">
                <button
                  type="button"
                  onClick={() => onOpenProduct(rel)}
                  className="w-full h-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5 flex flex-col gap-2.5 hover:border-brand-navy transition-colors cursor-pointer"
                >
                  <ZoomableImage
                    src={rel.img}
                    alt={rel.name}
                    zoomScale={1.25}
                    lang={lang}
                    wrapperClassName="w-full aspect-square rounded-md bg-light-surface-container-low"
                    className="w-full h-full object-cover"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {lang === 'bn' ? rel.categoryLabelBn : rel.categoryLabelEn}
                    </span>
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {rel.name}
                    </span>
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      {formatCurrency(rel.price, lang)}
                    </span>
                  </div>
                </button>
              </TiltGlowCard>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Viewed Strip */}
      {recentOther.length > 0 && (
        <section className="pt-4 border-t border-light-outline-variant flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'bn' ? 'আপনি সম্প্রতি দেখেছেন' : 'Recently Viewed'}
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {recentOther.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenProduct(item)}
                className="shrink-0 w-44 text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-2.5 hover:border-brand-navy transition-colors cursor-pointer flex flex-col gap-1.5"
              >
                <div className="w-full aspect-square rounded-md overflow-hidden bg-light-surface-container-low">
                  <ZoomableImage
                    src={item.img}
                    alt={item.name}
                    zoomScale={1.2}
                    lang={lang}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-title text-label-md text-light-on-surface truncate">
                  {item.name}
                </span>
                <span className="font-title text-label-lg text-light-primary tabular-nums">
                  {formatCurrency(item.price, lang)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
