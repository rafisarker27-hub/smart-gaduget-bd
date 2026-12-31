import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, Sparkles, X } from 'lucide-react';
import { PRE_ORDER_LAUNCHES, PreOrderLaunch } from '../data/preOrders';
import { formatCurrency } from '../data/products';
import { Lang } from '../types';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface HomePreOrderSectionProps {
  lang: Lang;
  onSuccess?: (msg: string) => void;
}

function getCountdownParts(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    mins: String(mins).padStart(2, '0'),
    secs: String(secs).padStart(2, '0'),
  };
}

export function HomePreOrderSection({ lang, onSuccess }: HomePreOrderSectionProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const baseLaunchMs = useMemo(() => Date.now(), []);
  const [activeLaunch, setActiveLaunch] = useState<PreOrderLaunch | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredColor, setPreferredColor] = useState('');
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const openModal = (launch: PreOrderLaunch) => {
    setActiveLaunch(launch);
    setPreferredColor(launch.colors[0] || '');
    setQty(1);
    setError('');
    setConfirmedId(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeLaunch) return;
    setError('');
    if (!customerName.trim() || phone.replace(/\D/g, '').length < 8) {
      setError(
        lang === 'bn'
          ? 'সঠিক নাম ও মোবাইল নম্বর দিন।'
          : 'Please enter your name and valid phone number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/preorders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          launchId: activeLaunch.id,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          preferredColor: preferredColor || undefined,
          qty,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        setError(
          data.error ||
            (lang === 'bn' ? 'প্রি-অর্ডার সম্পন্ন করা যায়নি।' : 'Could not submit pre-order.')
        );
        return;
      }
      setConfirmedId(data.id);
      setCustomerName('');
      setPhone('');
      setEmail('');
      onSuccess?.(
        lang === 'bn'
          ? `প্রি-অর্ডার রিজার্ভ হয়েছে (${data.id})!`
          : `Pre-order reserved (${data.id})!`
      );
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।'
          : 'Could not reach the server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <RevealOnScroll variant="up">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-label-sm font-label text-light-secondary uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আসন্ন এক্সক্লুসিভ লঞ্চ' : 'Upcoming Drops'}</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn' ? 'প্রি-অর্ডার ও লঞ্চ কাউন্টডাউন' : 'Pre-Order & Launch Countdown'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            {lang === 'bn'
              ? 'কোনো অগ্রিম ছাড়াই স্টক আসার আগেই আপনার পছন্দের গ্যাজেট রিজার্ভ করে রাখুন।'
              : 'Reserve upcoming flagship launches with zero advance payment and early-bird perks.'}
          </p>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
        {PRE_ORDER_LAUNCHES.map((launch, idx) => {
          const targetMs = baseLaunchMs + launch.launchOffsetDays * 24 * 60 * 60 * 1000;
          const cd = getCountdownParts(targetMs, nowMs);
          return (
            <RevealOnScroll key={launch.id} variant="scale" delay={idx * 60} className="h-full">
              <article className="h-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-3 hover:border-brand-navy transition-colors">
                <div className="flex flex-col gap-3">
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-light-surface-container-low">
                    <SafeImage
                      src={launch.img}
                      alt={launch.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-[11px] shadow-xs">
                      {lang === 'bn' ? launch.badgeBn : launch.badgeEn}
                    </span>
                  </div>

                  {/* Live Countdown */}
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    {[
                      { v: cd.days, l: lang === 'bn' ? 'দিন' : 'D' },
                      { v: cd.hours, l: lang === 'bn' ? 'ঘণ্টা' : 'H' },
                      { v: cd.mins, l: lang === 'bn' ? 'মি:' : 'M' },
                      { v: cd.secs, l: lang === 'bn' ? 'সে:' : 'S' },
                    ].map((box) => (
                      <div
                        key={box.l}
                        className="rounded-md bg-light-surface-container-low border border-light-outline-variant py-1"
                      >
                        <div className="font-mono text-label-md font-bold text-light-primary tabular-nums leading-tight">
                          {box.v}
                        </div>
                        <div className="font-label text-[10px] text-light-on-surface-variant">
                          {box.l}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {lang === 'bn' ? launch.categoryBn : launch.categoryEn}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                      {launch.name}
                    </h3>
                    <ul className="mt-1 flex flex-col gap-1">
                      {(lang === 'bn' ? launch.highlightsBn : launch.highlightsEn).map((h) => (
                        <li
                          key={h}
                          className="font-body text-label-sm text-light-on-surface-variant flex items-center gap-1.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/60">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-title text-title-lg text-light-primary tabular-nums">
                      {formatCurrency(launch.estimatedPrice, lang)}
                    </span>
                    <span className="font-label text-[11px] text-light-on-surface-variant inline-flex items-center gap-1">
                      <CalendarClock className="w-3 h-3" aria-hidden="true" />
                      <span>{lang === 'bn' ? launch.etaBn : launch.etaEn}</span>
                    </span>
                  </div>
                  <p className="font-label text-[11px] text-success">
                    {lang === 'bn' ? launch.bookingAdvanceBn : launch.bookingAdvanceEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => openModal(launch)}
                    className="btn-shimmer w-full py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    {lang === 'bn' ? 'প্রি-অর্ডার বুক করুন' : 'Reserve Pre-Order'}
                  </button>
                </div>
              </article>
            </RevealOnScroll>
          );
        })}
      </div>

      {/* Pre-Order Booking Modal */}
      {activeLaunch && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLaunch(null);
          }}
        >
          <div className="animate-drawer-in w-full max-w-md rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-label-sm text-light-secondary">
                  {lang === 'bn' ? 'জিরো-ডিপোজিট বুকিং' : 'Zero-Deposit Reservation'}
                </span>
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {activeLaunch.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveLaunch(null)}
                className="p-1.5 rounded-full hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {confirmedId ? (
              <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col items-center text-center gap-3">
                <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
                <p className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn'
                    ? 'আপনার প্রি-অর্ডার নিশ্চিত হয়েছে!'
                    : 'Pre-Order Request Received!'}
                </p>
                <p className="font-mono text-label-lg font-bold text-light-primary">{confirmedId}</p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'bn'
                    ? 'স্টক এলেই আমাদের টিম আপনাকে কল করে অগ্রাধিকার ভিত্তিতে ডেলিভারি নিশ্চিত করবে।'
                    : 'Our team will contact you first when stock arrives to confirm delivery.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveLaunch(null)}
                  className="mt-1 px-5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  {lang === 'bn' ? 'ঠিক আছে' : 'Done'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'আপনার নাম *' : 'Full Name *'}
                  </span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={lang === 'bn' ? 'যেমন: রাফি সরকার' : 'e.g. Rafi Sarker'}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">
                      {lang === 'bn' ? 'পছন্দের কালার' : 'Color'}
                    </span>
                    <select
                      value={preferredColor}
                      onChange={(e) => setPreferredColor(e.target.value)}
                      className="rounded-md border border-light-outline-variant bg-light-surface px-2.5 py-2 text-body-md"
                    >
                      {activeLaunch.colors.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md">
                      {lang === 'bn' ? 'পরিমাণ' : 'Qty'}
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={qty}
                      onChange={(e) =>
                        setQty(Math.min(10, Math.max(1, Number(e.target.value) || 1)))
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
                    />
                  </label>
                </div>

                {error && (
                  <p role="alert" className="text-body-md text-light-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shimmer mt-1 w-full py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
                >
                  {submitting
                    ? lang === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Reserving...'
                    : lang === 'bn'
                      ? 'রিজার্ভ নিশ্চিত করুন'
                      : 'Confirm Pre-Order'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
