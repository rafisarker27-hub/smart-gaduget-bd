import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  PackageSearch,
  Printer,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, OrderRecord, OrderStatus } from '../types';
import { SafeImage } from './SafeImage';

interface OrderTrackPageProps {
  lang: Lang;
  lastOrder: OrderRecord | null;
  onOpenInvoice: (order: OrderRecord) => void;
  onOpenClaims?: () => void;
  onBrowseCatalog: () => void;
}

const STEPS: Array<{
  status: Exclude<OrderStatus, 'cancelled'>;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
  icon: typeof ClipboardCheck;
}> = [
  {
    status: 'pending',
    labelBn: 'অর্ডার গৃহীত',
    labelEn: 'Order Placed',
    descBn: 'আমরা আপনার অর্ডার পেয়েছি',
    descEn: 'We received your order',
    icon: ClipboardCheck,
  },
  {
    status: 'confirmed',
    labelBn: 'কনফার্মড',
    labelEn: 'Confirmed',
    descBn: 'প্যাকিং ও ভেরিফিকেশন চলছে',
    descEn: 'Verified & packing started',
    icon: CheckCircle2,
  },
  {
    status: 'shipped',
    labelBn: 'কুরিয়ারে পাঠানো হয়েছে',
    labelEn: 'Shipped',
    descBn: 'আপনার ঠিকানায় ডেলিভারি পথে',
    descEn: 'Out with delivery partner',
    icon: Truck,
  },
  {
    status: 'delivered',
    labelBn: 'ডেলিভারি সম্পন্ন',
    labelEn: 'Delivered',
    descBn: 'সফলভাবে হাতে পৌঁছেছে',
    descEn: 'Successfully delivered',
    icon: CheckCircle2,
  },
];

export function OrderTrackPage({
  lang,
  lastOrder,
  onOpenInvoice,
  onOpenClaims,
  onBrowseCatalog,
}: OrderTrackPageProps) {
  const [orderId, setOrderId] = useState(lastOrder?.orderId || '');
  const [phone, setPhone] = useState(lastOrder?.phone || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);

  const handleTrack = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!orderId.trim() || !phone.trim()) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে অর্ডার আইডি এবং মোবাইল নম্বর দুটিই লিখুন।'
          : 'Please enter both Order ID and phone number.'
      );
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: orderId.trim(), phone: phone.trim() }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setTrackedOrder(null);
        setError(
          data.error ||
            (lang === 'bn'
              ? 'এই তথ্য দিয়ে কোনো অর্ডার পাওয়া যায়নি।'
              : 'No matching order found.')
        );
        return;
      }
      setTrackedOrder(data.order);
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যায়নি। আবার চেষ্টা করুন।'
          : 'Could not reach server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const activeStepIndex = trackedOrder
    ? STEPS.findIndex((s) => s.status === trackedOrder.status)
    : -1;

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-6 py-8 pb-24 md:pb-12 flex flex-col gap-8">
      <div className="animate-slide-down text-center flex flex-col items-center gap-2">
        <span className="w-12 h-12 rounded-2xl bg-light-primary text-light-on-primary inline-flex items-center justify-center shadow-md">
          <PackageSearch className="w-6 h-6" aria-hidden="true" />
        </span>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          {lang === 'bn' ? 'আপনার অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          {lang === 'bn'
            ? 'অর্ডার আইডি এবং অর্ডারের সময় দেওয়া মোবাইল নম্বর লিখে লাইভ স্ট্যাটাস দেখুন।'
            : 'Enter your Order ID and mobile number used during checkout to view live status.'}
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="animate-slide-up bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}
            </span>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="#SGBD-1234-567"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XX-XXXXXX"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="px-3 py-2 rounded-md bg-light-error-container/60 text-light-error font-body text-body-md">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {lastOrder ? (
            <button
              type="button"
              onClick={() => {
                setOrderId(lastOrder.orderId);
                setPhone(lastOrder.phone);
              }}
              className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
            >
              {lang === 'bn'
                ? `সর্বশেষ অর্ডার ব্যবহার করুন (${lastOrder.orderId})`
                : `Use last order (${lastOrder.orderId})`}
            </button>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60"
          >
            <PackageSearch className="w-4 h-4" aria-hidden="true" />
            <span>
              {loading
                ? lang === 'bn'
                  ? 'খোঁজা হচ্ছে...'
                  : 'Searching...'
                : lang === 'bn'
                  ? 'অর্ডার খুঁজুন'
                  : 'Track Status'}
            </span>
          </button>
        </div>
      </form>

      {trackedOrder && (
        <section className="animate-reveal-scale bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}
              </span>
              <h2 className="font-mono text-title-lg font-bold text-light-primary">
                {trackedOrder.orderId}
              </h2>
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {new Date(trackedOrder.createdAt).toLocaleString(
                  lang === 'bn' ? 'bn-BD' : 'en-US'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenInvoice(trackedOrder)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low hover:border-brand-navy font-label text-label-md text-light-primary cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ইনভয়েস দেখুন / প্রিন্ট' : 'View / Print Invoice'}</span>
            </button>
          </div>

          {trackedOrder.status === 'cancelled' ? (
            <div className="rounded-xl bg-light-error-container/50 border border-light-error/30 p-4 flex items-center gap-3 text-light-error">
              <XCircle className="w-6 h-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md">
                  {lang === 'bn' ? 'এই অর্ডারটি বাতিল করা হয়েছে' : 'This order was cancelled'}
                </p>
                <p className="font-body text-label-md opacity-90">
                  {lang === 'bn'
                    ? 'সহায়তার জন্য আমাদের হটলাইনে যোগাযোগ করুন।'
                    : 'Please contact our hotline if you have any questions.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const done = idx <= activeStepIndex;
                const current = idx === activeStepIndex;
                return (
                  <div
                    key={step.status}
                    className={`rounded-xl p-3.5 border transition-colors flex sm:flex-col items-center sm:items-start gap-3 ${
                      current
                        ? 'bg-light-primary text-light-on-primary border-light-primary shadow-md'
                        : done
                          ? 'bg-success/10 border-success/40 text-light-on-surface'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 ${
                        current
                          ? 'bg-brand-orange text-white'
                          : done
                            ? 'bg-success text-white'
                            : 'bg-light-surface-container-lowest border border-light-outline-variant'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-label-lg leading-tight">
                        {lang === 'bn' ? step.labelBn : step.labelEn}
                      </p>
                      <p className={`font-body text-[11px] mt-0.5 ${current ? 'text-white/80' : 'opacity-80'}`}>
                        {lang === 'bn' ? step.descBn : step.descEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items Summary */}
          <div className="flex flex-col gap-3">
            <h3 className="font-title text-title-md text-light-on-surface">
              {lang === 'bn' ? 'অর্ডারকৃত পণ্যসমূহ' : 'Ordered Items'}
            </h3>
            <div className="flex flex-col gap-2.5">
              {(trackedOrder.items || []).map((item, i) => (
                <div
                  key={`${item.id}-${i}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-light-surface-container-low/60 border border-light-outline-variant/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      className="w-12 h-12 rounded-md object-cover bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-label-lg text-light-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        {[
                          lang === 'bn' ? item.colorBn : item.colorEn,
                          lang === 'bn' ? item.variantLabelBn : item.variantLabelEn,
                          `x${item.qty}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>
                  <span className="font-title text-title-md text-light-primary tabular-nums whitespace-nowrap">
                    {formatCurrency(item.price * item.qty, lang)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
              <span className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn' ? 'সর্বমোট মূল্য' : 'Total Payable'}
              </span>
              <span className="font-headline text-title-lg text-light-primary tabular-nums">
                {formatCurrency(trackedOrder.total, lang)}
              </span>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-center gap-6">
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
        >
          {lang === 'bn' ? '← শপিংয়ে ফিরে যান' : '← Back to Shopping'}
        </button>
        {onOpenClaims && (
          <button
            type="button"
            onClick={onOpenClaims}
            className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'রিটার্ন / ওয়ারেন্টি ক্লেইম করুন →' : 'Request Return / Warranty →'}
          </button>
        )}
      </div>
    </main>
  );
}
