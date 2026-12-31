import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Search,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { formatCount } from '../data/products';
import { Lang, OrderRecord, WarrantyCheckResult } from '../types';

interface WarrantyCheckerPageProps {
  lang: Lang;
  lastOrder?: OrderRecord | null;
  onOpenClaims: () => void;
}

export function WarrantyCheckerPage({
  lang,
  lastOrder,
  onOpenClaims,
}: WarrantyCheckerPageProps) {
  const [orderId, setOrderId] = useState(lastOrder?.orderId || '');
  const [phone, setPhone] = useState(lastOrder?.phone || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<WarrantyCheckResult | null>(null);

  const handleCheck = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!orderId.trim() || phone.replace(/\D/g, '').length < 6) {
      setError(
        lang === 'bn'
          ? 'অর্ডার আইডি এবং মোবাইল নম্বর দুটিই সঠিকভাবে দিন।'
          : 'Please enter both Order ID and phone number used during checkout.'
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/warranty-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderId.trim(),
          phone: phone.trim(),
        }),
      });
      const data = (await res.json()) as WarrantyCheckResult & { error?: string };
      if (!res.ok || !data.orderId) {
        setError(
          data.error ||
            (lang === 'bn'
              ? 'এই অর্ডারের কোনো ওয়ারেন্টি তথ্য পাওয়া যায়নি।'
              : 'No matching order found for warranty verification.')
        );
        return;
      }
      setResult(data);
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।'
          : 'Could not reach the warranty verification server.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-14">
      <div className="mb-8 flex flex-col gap-2">
        <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-brand-sky/12 text-brand-sky font-label text-label-sm">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'অফিসিয়াল যাচাইকরণ' : 'Official Verification'}</span>
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-headline-md text-light-on-surface">
          {lang === 'bn' ? 'ওয়ারেন্টি ও সিরিয়াল চেকার' : 'Warranty & Serial Checker'}
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
          {lang === 'bn'
            ? 'আপনার অর্ডার আইডি ও ফোন নম্বর দিয়ে প্রতিটি পণ্যের সিরিয়াল কোড ও বাকি ওয়ারেন্টির মেয়াদ যাচাই করুন।'
            : 'Verify product serial codes, purchase dates, and remaining official warranty coverage instantly.'}
        </p>
      </div>

      <form
        onSubmit={handleCheck}
        className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end mb-6"
      >
        <label className="sm:col-span-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">
            {lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}
          </span>
          <input
            type="text"
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="SGBD-1234"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 font-mono text-body-md"
          />
        </label>
        <label className="sm:col-span-4 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">
            {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'}
          </span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 btn-shimmer inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>
            {loading
              ? lang === 'bn'
                ? 'যাচাই হচ্ছে...'
                : 'Checking...'
              : lang === 'bn'
                ? 'চেক করুন'
                : 'Verify'}
          </span>
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded-xl bg-light-error-container/60 text-light-error px-4 py-3 font-body text-body-md"
        >
          {error}
        </p>
      )}

      {result && (
        <section className="flex flex-col gap-4 animate-slide-up">
          <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-label-lg font-bold text-light-primary">
                {result.orderId}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {result.customerName} · {lang === 'bn' ? 'ক্রয়ের তারিখ:' : 'Purchased:'}{' '}
                {formatDate(result.purchaseDate)}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenClaims}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-md text-light-primary cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ওয়ারেন্টি ক্লেইম করুন' : 'File Warranty Claim'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {result.items.map((item) => {
              const totalDays = item.warrantyMonths * 30;
              const pct = Math.min(100, Math.max(0, Math.round((item.remainingDays / totalDays) * 100)));
              return (
                <article
                  key={item.serialCode}
                  className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-title text-title-md text-light-on-surface">
                        {item.name}
                      </h2>
                      <p className="font-mono text-label-sm text-light-on-surface-variant mt-0.5">
                        Serial: <strong className="text-light-on-surface">{item.serialCode}</strong> · SKU: {item.sku}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm ${
                        item.active
                          ? 'bg-success/15 text-success'
                          : 'bg-light-error-container text-light-error'
                      }`}
                    >
                      {item.active ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ShieldX className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {item.active
                          ? lang === 'bn'
                            ? 'ওয়ারেন্টি সক্রিয়'
                            : 'Active Warranty'
                          : lang === 'bn'
                            ? 'মেয়াদ শেষ / বাতিল'
                            : 'Expired / Inactive'}
                      </span>
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.active ? 'bg-success' : 'bg-light-error'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    <span>
                      {lang === 'bn'
                        ? `মেয়াদ: ${formatCount(item.warrantyMonths, 'bn')} মাস (শেষ: ${formatDate(item.expiryDate)})`
                        : `Coverage: ${item.warrantyMonths} months (Expires: ${formatDate(item.expiryDate)})`}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn'
                        ? `${formatCount(item.remainingDays, 'bn')} দিন বাকি`
                        : `${item.remainingDays} days remaining`}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
