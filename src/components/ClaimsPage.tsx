import { FormEvent, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { ClaimRecord, ClaimType, Lang, OrderRecord } from '../types';

interface ClaimsPageProps {
  lang: Lang;
  lastOrder: OrderRecord | null;
  onBrowseCatalog: () => void;
}

export function ClaimsPage({ lang, lastOrder, onBrowseCatalog }: ClaimsPageProps) {
  const [orderId, setOrderId] = useState(lastOrder?.orderId || '');
  const [phone, setPhone] = useState(lastOrder?.phone || '');
  const [type, setType] = useState<ClaimType>('warranty');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<ClaimRecord | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!orderId.trim() || !phone.trim() || reason.trim().length < 8) {
      setError(
        lang === 'bn'
          ? 'অর্ডার আইডি, মোবাইল নম্বর এবং সমস্যার সংক্ষিপ্ত বিবরণ (অন্তত ৮ অক্ষর) লিখুন।'
          : 'Please enter Order ID, phone number, and a brief reason (at least 8 characters).'
      );
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderId.trim(),
          phone: phone.trim(),
          type,
          reason: reason.trim(),
        }),
      });
      const data = (await res.json()) as ClaimRecord & { error?: string };
      if (!res.ok || !data.id) {
        setError(
          data.error ||
            (lang === 'bn' ? 'আবেদন জমা দেওয়া যায়নি।' : 'Could not submit request.')
        );
        return;
      }
      setSubmitted(data);
      setReason('');
    } catch {
      setError(lang === 'bn' ? 'সার্ভারের সাথে সংযোগ হয়নি।' : 'Server connection failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-8 pb-24 md:pb-12 flex flex-col gap-6">
      <div className="animate-slide-down text-center flex flex-col items-center gap-2">
        <span className="w-12 h-12 rounded-2xl bg-light-primary text-white inline-flex items-center justify-center shadow-md">
          <RotateCcw className="w-6 h-6" aria-hidden="true" />
        </span>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          {lang === 'bn'
            ? 'রিটার্ন, রিপ্লেসমেন্ট ও ওয়ারেন্টি ক্লেইম'
            : 'Return, Replacement & Warranty'}
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-lg">
          {lang === 'bn'
            ? 'আপনার অর্ডার আইডি ও মোবাইল নম্বর দিয়ে সরাসরি রিটার্ন বা ওয়ারেন্টি আবেদন জমা দিন। আমাদের টিম ২৪ ঘণ্টার মধ্যে যোগাযোগ করবে।'
            : 'Submit a return, replacement, or warranty request using your Order ID and checkout phone number.'}
        </p>
      </div>

      {submitted ? (
        <section className="animate-reveal-scale rounded-2xl border border-success bg-light-surface-container-low p-6 flex flex-col items-center text-center gap-3">
          <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {lang === 'bn' ? 'আপনার আবেদনটি গৃহীত হয়েছে!' : 'Request Submitted Successfully!'}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'bn'
              ? `ক্লেইম আইডি: ${submitted.id} · অর্ডার: ${submitted.orderId}। আমাদের সাপোর্ট টিম শীঘ্রই কল করবে।`
              : `Claim ID: ${submitted.id} · Order: ${submitted.orderId}. Our support team will contact you shortly.`}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-on-surface cursor-pointer"
            >
              {lang === 'bn' ? 'নতুন আবেদন' : 'Submit Another'}
            </button>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-5 py-2 rounded-md bg-light-primary text-white font-label text-label-md cursor-pointer"
            >
              {lang === 'bn' ? 'শপিংয়ে ফিরুন' : 'Back to Catalog'}
            </button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="animate-slide-up rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 shadow-sm flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}
              </span>
              <input
                type="text"
                required
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="#SGBD-1234-567"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-body-md focus:border-light-primary focus:outline-none"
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
                className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'আবেদনের ধরন' : 'Request Type'}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(['warranty', 'replacement', 'return'] as ClaimType[]).map((t) => {
                const active = type === t;
                const label =
                  t === 'warranty'
                    ? lang === 'bn'
                      ? 'ওয়ারেন্টি'
                      : 'Warranty'
                    : t === 'replacement'
                      ? lang === 'bn'
                        ? 'রিপ্লেসমেন্ট'
                        : 'Replacement'
                      : lang === 'bn'
                        ? 'রিটার্ন'
                        : 'Return';
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`py-2.5 px-3 rounded-lg font-label text-label-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-white border-light-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-brand-navy'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'সমস্যার বিস্তারিত বিবরণ' : 'Describe the Issue'}
            </span>
            <textarea
              rows={4}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'পণ্যের সমস্যা বা রিটার্নের কারণ বিস্তারিত লিখুন...'
                  : 'Please describe the product issue or reason for return...'
              }
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none resize-none"
            />
          </label>

          {error && (
            <p role="alert" className="px-3 py-2 rounded-md bg-light-error-container/60 text-light-error font-body text-body-md">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-shimmer inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-white hover:bg-light-primary-container font-label text-label-lg cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {submitting
                ? lang === 'bn'
                  ? 'জমা হচ্ছে...'
                  : 'Submitting...'
                : lang === 'bn'
                  ? 'আবেদন জমা দিন'
                  : 'Submit Claim Request'}
            </span>
          </button>
        </form>
      )}
    </main>
  );
}
