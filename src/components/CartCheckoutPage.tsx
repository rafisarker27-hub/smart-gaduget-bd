import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Gift,
  Minus,
  PackageSearch,
  Plus,
  Printer,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { BD_DISTRICTS } from '../data/bdDistricts';
import { formatCurrency } from '../data/products';
import {
  CartItem,
  Coupon,
  Lang,
  MfsProvider,
  OrderRecord,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types';
import { ConfettiBurst } from './ConfettiBurst';
import { SafeImage } from './SafeImage';

export interface OrderSubmissionPayload {
  customerName: string;
  phone: string;
  address: string;
  district?: string;
  zone: 60 | 120;
  paymentMethod: PaymentMethod;
  mfsProvider?: MfsProvider;
  mfsSenderNumber?: string;
  trxId?: string;
  couponCode?: string;
  isGift?: boolean;
  giftRecipient?: string;
  giftMessage?: string;
  hidePriceOnInvoice?: boolean;
  items: CartItem[];
}

interface CartCheckoutPageProps {
  lang: Lang;
  cart: CartItem[];
  products?: Product[];
  settings: StoreSettings;
  availableCoupons?: Coupon[];
  lastOrder: OrderRecord | null;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onAddProduct?: (product: Product) => void;
  onPlaceOrder: (payload: OrderSubmissionPayload) => Promise<OrderRecord>;
  onBrowseCatalog: () => void;
  onOpenInvoice?: (order: OrderRecord) => void;
  onOpenTrack?: () => void;
}

export function CartCheckoutPage({
  lang,
  cart,
  products = [],
  settings,
  availableCoupons = [],
  lastOrder,
  onUpdateQty,
  onRemoveItem,
  onAddProduct,
  onPlaceOrder,
  onBrowseCatalog,
  onOpenInvoice,
  onOpenTrack,
}: CartCheckoutPageProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [zone, setZone] = useState<60 | 120>(60);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [mfsProvider, setMfsProvider] = useState<MfsProvider>('bkash');
  const [mfsSenderNumber, setMfsSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<OrderRecord | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState<number>(0);

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    labelBn?: string;
    labelEn?: string;
  } | null>(null);

  // Gift mode state
  const [isGift, setIsGift] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [hidePriceOnInvoice, setHidePriceOnInvoice] = useState(true);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
  const netAfterDiscount = Math.max(0, subtotal - discount);
  const freeThreshold =
    typeof settings.freeDeliveryThreshold === 'number' ? settings.freeDeliveryThreshold : 3000;
  const qualifiesFreeDelivery = cart.length > 0 && freeThreshold > 0 && netAfterDiscount >= freeThreshold;
  const remainingForFree = Math.max(0, freeThreshold - netAfterDiscount);
  const freeProgressPct =
    freeThreshold > 0 ? Math.min(100, Math.round((netAfterDiscount / freeThreshold) * 100)) : 0;
  const giftWrapFee =
    isGift && cart.length > 0
      ? typeof settings.giftWrapFee === 'number'
        ? settings.giftWrapFee
        : 50
      : 0;
  const deliveryFee =
    cart.length > 0
      ? qualifiesFreeDelivery
        ? 0
        : zone === 120
          ? settings.deliveryOutsideDhaka
          : settings.deliveryInsideDhaka
      : 0;
  const total = Math.max(0, netAfterDiscount + deliveryFee + giftWrapFee);

  const cartIds = new Set(cart.map((c) => c.id));
  const addOnSuggestions = products
    .filter((p) => p.inStock && !cartIds.has(p.id) && p.price <= 1200)
    .slice(0, 3);

  const applyCouponCode = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;
    if (subtotal <= 0) {
      setCouponError(lang === 'bn' ? 'আগে কার্টে পণ্য যোগ করুন।' : 'Add items to cart first.');
      return;
    }
    setCouponError('');
    setCouponLoading(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, subtotal }),
      });
      const data = (await res.json()) as {
        code?: string;
        discount?: number;
        labelBn?: string;
        labelEn?: string;
        error?: string;
      };
      if (!res.ok || !data.code || typeof data.discount !== 'number') {
        setAppliedCoupon(null);
        setCouponError(data.error || (lang === 'bn' ? 'ভুল কুপন কোড।' : 'Invalid promo code.'));
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discount: data.discount,
        labelBn: data.labelBn,
        labelEn: data.labelEn,
      });
      setCouponInput(data.code);
    } catch {
      setCouponError(lang === 'bn' ? 'যাচাই করা যায়নি।' : 'Could not verify code.');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleConfirmOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.length === 0) {
      setFormError(
        lang === 'bn'
          ? 'অর্ডার করতে অন্তত একটি পণ্য কার্টে যোগ করুন।'
          : 'Please add at least one product to your cart first.'
      );
      return;
    }

    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setFormError(
        lang === 'bn'
          ? 'অনুগ্রহ করে নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।'
          : 'Please fill in your full name, mobile number, and delivery address.'
      );
      return;
    }

    if (
      paymentMethod === 'mfs' &&
      (mfsSenderNumber.replace(/\D/g, '').length < 10 || trxId.trim().length < 5)
    ) {
      setFormError(
        lang === 'bn'
          ? 'বিকাশ/নগদ পেমেন্টের জন্য সেন্ডার নম্বর এবং সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।'
          : 'Please enter the sender phone number and Transaction ID (TrxID) for bKash/Nagad.'
      );
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const confirmed = await onPlaceOrder({
        customerName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        district,
        zone,
        paymentMethod,
        ...(paymentMethod === 'mfs'
          ? {
              mfsProvider,
              mfsSenderNumber: mfsSenderNumber.trim(),
              trxId: trxId.trim().toUpperCase(),
            }
          : {}),
        couponCode: appliedCoupon?.code,
        ...(isGift
          ? {
              isGift: true,
              giftRecipient: giftRecipient.trim() || undefined,
              giftMessage: giftMessage.trim() || undefined,
              hidePriceOnInvoice,
            }
          : {}),
        items: cart,
      });
      setOrderConfirmed(confirmed);
      setConfettiTrigger((k) => k + 1);
      setFullName('');
      setPhone('');
      setAddress('');
      setMfsSenderNumber('');
      setTrxId('');
      setIsGift(false);
      setGiftRecipient('');
      setGiftMessage('');
      setAppliedCoupon(null);
      setCouponInput('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : lang === 'bn'
            ? 'অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Could not place your order. Please try again.';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeBannerOrder = orderConfirmed || (cart.length === 0 ? lastOrder : null);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 pb-24 md:pb-12 flex flex-col gap-8">
      <ConfettiBurst active={confettiTrigger > 0} triggerKey={confettiTrigger} />
      <h1 className="animate-slide-down font-headline text-headline-lg text-light-on-surface">
        {lang === 'bn' ? 'শপিং কার্ট ও অর্ডার ফর্ম' : 'Shopping Cart & Online Order'}
      </h1>

      {/* Order Success Banner */}
      {activeBannerOrder && (
        <div
          role="status"
          className="animate-slide-down bg-light-surface-container-low border border-success rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">
                {lang === 'bn'
                  ? 'অভিনন্দন! আপনার অর্ডারটি গৃহীত হয়েছে'
                  : 'Order Confirmed! Thank you for shopping'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn'
                  ? `অর্ডার আইডি: ${activeBannerOrder.orderId} · মোট: ${formatCurrency(activeBannerOrder.total, 'bn')} · আমাদের প্রতিনিধি শীঘ্রই কল করবেন।`
                  : `Order ID: ${activeBannerOrder.orderId} · Total: ${formatCurrency(activeBannerOrder.total, 'en')} · Our team will call you shortly.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenInvoice && (
              <button
                type="button"
                onClick={() => onOpenInvoice(activeBannerOrder)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-sm text-light-primary cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'ইনভয়েস' : 'Invoice'}</span>
              </button>
            )}
            {onOpenTrack && (
              <button
                type="button"
                onClick={onOpenTrack}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-sm text-light-primary cursor-pointer"
              >
                <PackageSearch className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'ট্র্যাক করুন' : 'Track'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'bn' ? 'আরও পণ্য দেখুন' : 'Continue Shopping'}
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleConfirmOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        noValidate
      >
        {/* Left: Cart Items + Shipping Form */}
        <div className="animate-slide-right lg:col-span-7 flex flex-col gap-6">
          {/* Cart Items */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'আপনার কার্টের পণ্যসমূহ' : 'Items in Your Cart'}
            </h2>

            {cart.length === 0 ? (
              <div className="py-8 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-primary">
                  <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn' ? 'আপনার কার্টটি খালি' : 'Your cart is empty'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'bn'
                    ? 'পছন্দের স্মার্ট গ্যাজেট বেছে নিয়ে কার্টে যোগ করুন।'
                    : 'Browse our smartwatches, earbuds, and chargers to add items.'}
                </p>
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="mt-1 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'সব পণ্য দেখুন' : 'Shop All Gadgets'}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cart.map((item) => {
                  const rowKey = item.cartKey || String(item.id);
                  const meta = [
                    lang === 'bn' ? item.colorBn : item.colorEn,
                    lang === 'bn' ? item.variantLabelBn : item.variantLabelEn,
                  ]
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <div
                      key={rowKey}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SafeImage
                          src={item.img}
                          alt={item.name}
                          className="w-16 h-16 rounded-md object-cover bg-light-surface-container-low shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-light-on-surface truncate">
                            {item.name}
                          </h3>
                          {meta && (
                            <p className="font-body text-label-sm text-light-on-surface-variant">
                              {meta}
                            </p>
                          )}
                          <span className="font-body text-body-md text-light-primary tabular-nums">
                            {formatCurrency(item.price, lang)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="inline-flex items-center border border-light-outline-variant rounded-md">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => onUpdateQty(rowKey, -1)}
                            className="px-2.5 py-1.5 text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="px-3 py-1 font-title text-title-md tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => onUpdateQty(rowKey, 1)}
                            className="px-2.5 py-1.5 text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(rowKey)}
                          aria-label="Remove item"
                          className="p-1.5 text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Free Delivery Progress Bar */}
            {cart.length > 0 && freeThreshold > 0 && (
              <div className="mt-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-3.5 flex flex-col gap-2">
                <div className="flex items-center gap-2 font-label text-label-md text-light-on-surface">
                  {qualifiesFreeDelivery ? (
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                  ) : (
                    <Truck className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {qualifiesFreeDelivery
                      ? lang === 'bn'
                        ? 'অভিনন্দন! আপনার এই অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি!'
                        : 'Congratulations! You unlocked FREE delivery!'
                      : lang === 'bn'
                        ? `ফ্রি ডেলিভারি পেতে আর ${formatCurrency(remainingForFree, 'bn')} যোগ করুন`
                        : `Add ${formatCurrency(remainingForFree, 'en')} more to unlock FREE delivery`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-light-outline-variant/50 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      qualifiesFreeDelivery ? 'bg-success' : 'bg-brand-orange'
                    }`}
                    style={{ width: `${freeProgressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Smart Add-On Upsells */}
            {cart.length > 0 && onAddProduct && addOnSuggestions.length > 0 && (
              <div className="mt-1 pt-3 border-t border-dashed border-light-outline-variant flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 font-label text-label-sm text-light-primary">
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'একসাথে নিতে পারেন (জনপ্রিয় অ্যাড-অন)' : 'Recommended Add-Ons'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {addOnSuggestions.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 p-2.5 flex items-center gap-2.5"
                    >
                      <SafeImage
                        src={prod.img}
                        alt={prod.name}
                        className="w-11 h-11 rounded-md object-cover shrink-0 bg-light-surface"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-label-sm text-light-on-surface truncate">
                          {prod.name}
                        </p>
                        <div className="flex items-center justify-between gap-1 mt-0.5">
                          <span className="font-label text-[11px] text-light-primary tabular-nums">
                            {formatCurrency(prod.price, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddProduct(prod)}
                            className="px-2 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-[10px] cursor-pointer"
                          >
                            {lang === 'bn' ? '+ যোগ' : '+ Add'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Delivery Address Form */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-4">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'ডেলিভারির তথ্য' : 'Delivery Details'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  {lang === 'bn' ? 'আপনার নাম' : 'Full Name'}
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: তারিকুল ইসলাম' : 'e.g. Tariqul Islam'}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'সম্পূর্ণ ঠিকানা' : 'Full Address'}
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'বাসা নং, রোড, এলাকা (যেমন: ধানমন্ডি, ঢাকা)'
                    : 'House, Road, Area (e.g. Dhanmondi, Dhaka)'
                }
                className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
              />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  {lang === 'bn' ? 'জেলা নির্বাচন করুন (৬৪ জেলা)' : 'Select District (All 64)'}
                </span>
                <select
                  value={district}
                  onChange={(e) => {
                    const nextDist = e.target.value;
                    setDistrict(nextDist);
                    const meta = BD_DISTRICTS.find((d) => d.nameEn === nextDist);
                    setZone(meta?.isDhakaCity ? 60 : 120);
                  }}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky cursor-pointer"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d.nameEn} value={d.nameEn}>
                      {lang === 'bn' ? `${d.nameBn} (${d.nameEn})` : `${d.nameEn} — ${d.nameBn}`}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col gap-1.5 justify-center">
                <span className="font-label text-label-md text-light-on-surface">
                  {lang === 'bn' ? 'আনুমানিক ডেলিভারি' : 'Estimated Delivery'}
                </span>
                <p className="font-body text-body-md text-light-primary font-medium tabular-nums">
                  {zone === 60
                    ? lang === 'bn'
                      ? `২৪ ঘণ্টা এক্সপ্রেস · ${formatCurrency(settings.deliveryInsideDhaka, 'bn')}`
                      : `24h Express · ${formatCurrency(settings.deliveryInsideDhaka, 'en')}`
                    : lang === 'bn'
                      ? `২–৩ কার্যদিবস · ${formatCurrency(settings.deliveryOutsideDhaka, 'bn')}`
                      : `2–3 Business Days · ${formatCurrency(settings.deliveryOutsideDhaka, 'en')}`}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'ডেলিভারি এলাকা' : 'Delivery Zone'}
              </span>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="zone"
                    checked={zone === 60}
                    onChange={() => setZone(60)}
                    className="w-4 h-4 accent-brand-navy cursor-pointer"
                  />
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">
                    {lang === 'bn'
                      ? `ঢাকার ভেতরে (${formatCurrency(settings.deliveryInsideDhaka, 'bn')})`
                      : `Inside Dhaka (${formatCurrency(settings.deliveryInsideDhaka, 'en')})`}
                  </span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="zone"
                    checked={zone === 120}
                    onChange={() => setZone(120)}
                    className="w-4 h-4 accent-brand-navy cursor-pointer"
                  />
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">
                    {lang === 'bn'
                      ? `ঢাকার বাইরে (${formatCurrency(settings.deliveryOutsideDhaka, 'bn')})`
                      : `Outside Dhaka (${formatCurrency(settings.deliveryOutsideDhaka, 'en')})`}
                  </span>
                </label>
              </div>
            </div>

            {/* Gift Mode Options */}
            <div className="mt-2 pt-4 border-t border-light-outline-variant flex flex-col gap-3">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGift}
                  onChange={(e) => setIsGift(e.target.checked)}
                  className="w-4 h-4 accent-brand-orange cursor-pointer"
                />
                <Gift className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                <span className="font-label text-label-lg text-light-on-surface">
                  {lang === 'bn'
                    ? `গিফট হিসেবে পাঠান (+${formatCurrency(settings.giftWrapFee ?? 50, 'bn')} প্রিমিয়াম র‍্যাপিং)`
                    : `Send as a Gift (+${formatCurrency(settings.giftWrapFee ?? 50, 'en')} gift wrap)`}
                </span>
              </label>

              {isGift && (
                <div className="rounded-lg border border-brand-orange/40 bg-brand-orange/5 p-4 flex flex-col gap-3">
                  <input
                    type="text"
                    value={giftRecipient}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    placeholder={
                      lang === 'bn' ? 'প্রাপকের নাম (যেমন: রাফি / আম্মু)' : "Recipient's name"
                    }
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    maxLength={240}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'শুভেচ্ছা বার্তা লিখুন (যেমন: শুভ জন্মদিন!)'
                        : 'Write a short greeting card note...'
                    }
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hidePriceOnInvoice}
                      onChange={(e) => setHidePriceOnInvoice(e.target.checked)}
                      className="w-4 h-4 accent-brand-navy cursor-pointer"
                    />
                    <span className="font-body text-label-md text-light-on-surface">
                      {lang === 'bn'
                        ? 'ইনভয়েসে দাম লুকিয়ে রাখুন (Hide Prices)'
                        : 'Hide prices on gift invoice'}
                    </span>
                  </label>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right: Order Summary, Coupon & Payment */}
        <aside className="animate-slide-left lg:col-span-5 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5 lg:sticky lg:top-24">
          <h2 className="font-title text-title-lg text-light-on-surface">
            {lang === 'bn' ? 'অর্ডার সামারি' : 'Order Summary'}
          </h2>

          {/* Promo / Coupon Code Input */}
          <div className="flex flex-col gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3.5">
            <div className="flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
              <Tag className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
              <span>{lang === 'bn' ? 'কুপন / প্রোমো কোড' : 'Promo / Coupon Code'}</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="NEW100"
                className="flex-1 min-w-0 rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md uppercase focus:border-light-primary focus:outline-none"
              />
              <button
                type="button"
                disabled={couponLoading || !couponInput.trim()}
                onClick={() => void applyCouponCode(couponInput)}
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {couponLoading
                  ? '...'
                  : lang === 'bn'
                    ? 'প্রয়োগ'
                    : 'Apply'}
              </button>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-success/10 text-success font-label text-label-sm">
                <span>
                  {appliedCoupon.code} — -{formatCurrency(discount, lang)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput('');
                  }}
                  aria-label="Remove coupon"
                  className="hover:opacity-70 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            {couponError && (
              <p className="font-body text-label-sm text-light-error">{couponError}</p>
            )}
            {availableCoupons.length > 0 && !appliedCoupon && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {availableCoupons.slice(0, 3).map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => void applyCouponCode(c.code)}
                    className="px-2 py-0.5 rounded-md border border-dashed border-brand-orange/60 bg-brand-orange/5 text-light-secondary font-mono text-[11px] hover:bg-brand-orange/15 cursor-pointer"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-b border-light-outline-variant pb-4">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn' ? 'সাবটোটাল' : 'Subtotal'}
              </span>
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {formatCurrency(subtotal, lang)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex items-center justify-between text-success">
                <span className="font-body text-body-md">
                  {lang === 'bn'
                    ? `কুপন ছাড় (${appliedCoupon?.code})`
                    : `Promo Discount (${appliedCoupon?.code})`}
                </span>
                <span className="font-title text-title-md tabular-nums">
                  -{formatCurrency(discount, lang)}
                </span>
              </div>
            )}
            {giftWrapFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'bn' ? 'গিফট র‍্যাপিং ও কার্ড' : 'Gift Wrap & Card'}
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatCurrency(giftWrapFee, lang)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn' ? 'ডেলিভারি চার্জ' : 'Delivery Fee'}
              </span>
              <span
                className={`font-title text-title-md tabular-nums ${
                  qualifiesFreeDelivery ? 'text-success' : 'text-light-on-surface'
                }`}
              >
                {qualifiesFreeDelivery
                  ? lang === 'bn'
                    ? 'ফ্রি!'
                    : 'FREE'
                  : formatCurrency(deliveryFee, lang)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'সর্বমোট' : 'Total Payable'}
            </span>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {formatCurrency(total, lang)}
            </span>
          </div>

          {/* Payment Method */}
          <div className="flex flex-col gap-2.5">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}
            </span>
            <label
              className={`flex items-center gap-3 p-3 rounded-md bg-light-surface-container-lowest cursor-pointer transition-colors ${
                paymentMethod === 'cod'
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant'
              }`}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                className="w-4 h-4 accent-brand-navy cursor-pointer"
              />
              <span className="font-label text-label-lg text-light-on-surface">
                {lang === 'bn'
                  ? 'ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা)'
                  : 'Cash on Delivery'}
              </span>
            </label>
            <label
              className={`flex items-center gap-3 p-3 rounded-md bg-light-surface-container-lowest cursor-pointer transition-colors ${
                paymentMethod === 'mfs'
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant'
              }`}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === 'mfs'}
                onChange={() => setPaymentMethod('mfs')}
                className="w-4 h-4 accent-brand-navy cursor-pointer"
              />
              <span className="font-label text-label-lg text-light-on-surface">
                {lang === 'bn'
                  ? 'বিকাশ / নগদ অনলাইন পেমেন্ট'
                  : 'bKash / Nagad Online Payment'}
              </span>
            </label>

            {paymentMethod === 'mfs' && (
              <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3">
                <p className="font-body text-label-sm text-light-on-surface-variant leading-relaxed">
                  {lang === 'bn'
                    ? `নিচের নম্বরে ${formatCurrency(total, 'bn')} Send Money করুন (${settings.hotline}), তারপর সেন্ডার নম্বর ও TrxID লিখুন:`
                    : `Send Money ${formatCurrency(total, 'en')} to ${settings.hotline}, then enter your sender number and TrxID:`}
                </p>
                <div className="flex gap-2">
                  {(['bkash', 'nagad'] as MfsProvider[]).map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setMfsProvider(prov)}
                      className={`flex-1 py-1.5 rounded-md font-label text-label-sm border cursor-pointer transition-colors ${
                        mfsProvider === prov
                          ? 'bg-light-primary text-white border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                      }`}
                    >
                      {prov === 'bkash' ? 'bKash' : 'Nagad'}
                    </button>
                  ))}
                </div>
                <input
                  type="tel"
                  required
                  value={mfsSenderNumber}
                  onChange={(e) => setMfsSenderNumber(e.target.value)}
                  placeholder={lang === 'bn' ? 'যে নম্বর থেকে পাঠিয়েছেন (017XX...)' : 'Sender number (017XX...)'}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md focus:border-light-primary focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                  placeholder={lang === 'bn' ? 'ট্রানজেকশন আইডি (TrxID)' : 'Transaction ID (e.g. BL94X7K2)'}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md uppercase focus:border-light-primary focus:outline-none"
                />
              </div>
            )}
          </div>

          {formError && (
            <p
              role="alert"
              className="text-body-md font-medium text-light-error bg-light-error-container/60 rounded-md px-3 py-2"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-lg transition-opacity duration-state-change ${
              submitting ? 'opacity-65 cursor-wait' : 'btn-shimmer hover:opacity-90 cursor-pointer'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? lang === 'bn'
                  ? 'অর্ডার পাঠানো হচ্ছে...'
                  : 'Submitting Order...'
                : lang === 'bn'
                  ? 'অর্ডার নিশ্চিত করুন'
                  : 'Confirm Order'}
            </span>
          </button>
        </aside>
      </form>
    </main>
  );
}
