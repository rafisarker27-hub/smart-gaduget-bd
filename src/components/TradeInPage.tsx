import { FormEvent, useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { TRADE_IN_MODELS, estimateTradeInValue } from '../data/tradeIn';
import { Lang, TradeInCondition } from '../types';

interface TradeInPageProps {
  lang: Lang;
  onBrowseCatalog: () => void;
}

const CONDITION_OPTIONS: Array<{
  id: TradeInCondition;
  labelBn: string;
  labelEn: string;
  descBn: string;
  descEn: string;
}> = [
  {
    id: 'flawless',
    labelBn: 'একদম নতুনের মতো',
    labelEn: 'Flawless',
    descBn: 'কোনো দাগ বা স্ক্র্যাচ নেই',
    descEn: 'Zero scratches or dents',
  },
  {
    id: 'good',
    labelBn: 'ভালো অবস্থা',
    labelEn: 'Good',
    descBn: 'সামান্য ব্যবহারের চিহ্ন',
    descEn: 'Light normal wear',
  },
  {
    id: 'fair',
    labelBn: 'মোটামুটি',
    labelEn: 'Fair',
    descBn: 'বডিতে দৃশ্যমান দাগ আছে',
    descEn: 'Visible scuffs/dents',
  },
  {
    id: 'cracked',
    labelBn: 'ডিসপ্লে/গ্লাস ফাটা',
    labelEn: 'Cracked',
    descBn: 'স্ক্রিন বা ব্যাক গ্লাস ক্ষতিগ্রস্ত',
    descEn: 'Cracked glass or display',
  },
];

export function TradeInPage({ lang, onBrowseCatalog }: TradeInPageProps) {
  const [modelId, setModelId] = useState(TRADE_IN_MODELS[4].id); // iPhone 13 default
  const selectedModel = useMemo(
    () => TRADE_IN_MODELS.find((m) => m.id === modelId) || TRADE_IN_MODELS[0],
    [modelId]
  );
  const [storage, setStorage] = useState(selectedModel.storages[0]);
  const [condition, setCondition] = useState<TradeInCondition>('good');
  const [batteryHealth, setBatteryHealth] = useState('80-89');
  const [hasBox, setHasBox] = useState(true);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [targetProduct, setTargetProduct] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleModelChange = (nextId: string) => {
    setModelId(nextId);
    const nextModel = TRADE_IN_MODELS.find((m) => m.id === nextId);
    if (nextModel) {
      setStorage(nextModel.storages[0]);
    }
  };

  const estimate = useMemo(
    () =>
      estimateTradeInValue({
        modelId,
        storage,
        condition,
        batteryHealth,
        hasBox,
      }),
    [modelId, storage, condition, batteryHealth, hasBox]
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || phone.replace(/\D/g, '').length < 8) {
      setError(
        lang === 'bn'
          ? 'সঠিক নাম এবং মোবাইল নম্বর লিখুন।'
          : 'Please enter a valid name and phone number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/trade-ins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          deviceModelId: modelId,
          storage,
          condition,
          batteryHealth,
          hasBox,
          targetProduct: targetProduct.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        setError(
          data.error ||
            (lang === 'bn' ? 'রিকোয়েস্ট পাঠানো যায়নি।' : 'Could not submit trade-in request.')
        );
        return;
      }
      setSubmittedId(data.id);
      setCustomerName('');
      setPhone('');
      setTargetProduct('');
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
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-8 md:py-10 pb-24 md:pb-14">
      <div className="mb-8 flex flex-col gap-2">
        <span className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange/12 text-light-secondary font-label text-label-sm">
          <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'bn' ? 'এক্সচেঞ্জ ও ট্রেড-ইন' : 'Smart Exchange'}</span>
        </span>
        <h1 className="font-headline text-display-lg-mobile md:text-headline-md text-light-on-surface">
          {lang === 'bn'
            ? 'পুরোনো ফোন এক্সচেঞ্জ ক্যালকুলেটর'
            : 'Trade-In & Old Phone Exchange'}
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-2xl">
          {lang === 'bn'
            ? 'আপনার বর্তমান ডিভাইসের আনুমানিক এক্সচেঞ্জ মূল্য এখনই জানুন এবং নতুন গ্যাজেটে ইনস্ট্যান্ট ডিসকাউন্ট নিন।'
            : 'Get an instant estimated trade-in range for your old device and apply it toward your next upgrade.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calculator Controls */}
        <section className="lg:col-span-7 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'ডিভাইস মডেল নির্বাচন করুন' : 'Select Device Model'}
              </span>
              <select
                value={modelId}
                onChange={(e) => handleModelChange(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md cursor-pointer"
              >
                {TRADE_IN_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.brand} — {m.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'স্টোরেজ / ভ্যারিয়েন্ট' : 'Storage / Kit'}
              </span>
              <select
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md cursor-pointer"
              >
                {selectedModel.storages.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'bn' ? 'ডিভাইসের কন্ডিশন' : 'Physical Condition'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CONDITION_OPTIONS.map((opt) => {
                const active = condition === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCondition(opt.id)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-light-primary bg-light-primary/8'
                        : 'border-light-outline-variant bg-light-surface hover:border-brand-navy'
                    }`}
                  >
                    <p className="font-title text-label-lg text-light-on-surface">
                      {lang === 'bn' ? opt.labelBn : opt.labelEn}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {lang === 'bn' ? opt.descBn : opt.descEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn' ? 'ব্যাটারি হেলথ' : 'Battery Health'}
              </span>
              <select
                value={batteryHealth}
                onChange={(e) => setBatteryHealth(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2.5 text-body-md cursor-pointer"
              >
                <option value="90+">{lang === 'bn' ? '৯০% বা তার বেশি' : '90% or above'}</option>
                <option value="80-89">{lang === 'bn' ? '৮০% – ৮৯%' : '80% – 89%'}</option>
                <option value="<80">{lang === 'bn' ? '৮০% এর নিচে' : 'Below 80%'}</option>
              </select>
            </label>

            <label className="mt-5 inline-flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasBox}
                onChange={(e) => setHasBox(e.target.checked)}
                className="w-4 h-4 accent-brand-navy"
              />
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'bn'
                  ? 'অরিজিনাল বক্স ও ক্যাশ মেমো আছে (+৳১,৫০০)'
                  : 'Original box & invoice included (+৳1,500)'}
              </span>
            </label>
          </div>
        </section>

        {/* Estimate & Booking Form */}
        <section className="lg:col-span-5 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5 md:p-6 flex flex-col gap-5">
          <div className="rounded-xl bg-light-primary text-light-on-primary p-5 flex flex-col gap-2">
            <div className="flex items-center gap-2 opacity-85 font-label text-label-sm">
              <Smartphone className="w-4 h-4 text-brand-orange" aria-hidden="true" />
              <span>
                {estimate?.deviceName} · {storage}
              </span>
            </div>
            <p className="font-body text-label-md opacity-90">
              {lang === 'bn' ? 'আনুমানিক এক্সচেঞ্জ মূল্য' : 'Estimated Exchange Value'}
            </p>
            <p className="font-headline text-headline-md tabular-nums">
              {estimate
                ? `${formatCurrency(estimate.min, lang)} – ${formatCurrency(estimate.max, lang)}`
                : '—'}
            </p>
            <p className="inline-flex items-center gap-1.5 text-label-sm opacity-85">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-orange shrink-0" aria-hidden="true" />
              <span>
                {lang === 'bn'
                  ? 'ফাইনাল মূল্য ডিভাইস যাচাইয়ের পর নির্ধারিত হবে'
                  : 'Final value confirmed after physical inspection'}
              </span>
            </p>
          </div>

          {submittedId ? (
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5 flex flex-col items-center text-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
              <h2 className="font-title text-title-md text-light-on-surface">
                {lang === 'bn'
                  ? 'ট্রেড-ইন রিকোয়েস্ট জমা হয়েছে!'
                  : 'Trade-In Request Submitted!'}
              </h2>
              <p className="font-mono text-label-lg font-bold text-light-primary">{submittedId}</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn'
                  ? 'আমাদের প্রতিনিধি ২৪ ঘণ্টার মধ্যে আপনার সাথে যোগাযোগ করে পিকআপ বা স্টোর ভিজিট শিডিউল করবেন।'
                  : 'Our team will contact you within 24 hours to schedule inspection or pickup.'}
              </p>
              <div className="flex flex-wrap gap-2 justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant font-label text-label-md cursor-pointer"
                >
                  {lang === 'bn' ? 'আরেকটি ডিভাইস দেখুন' : 'Check Another'}
                </button>
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                >
                  {lang === 'bn' ? 'নতুন গ্যাজেট দেখুন' : 'Browse Gadgets'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <h2 className="font-title text-title-md text-light-on-surface">
                {lang === 'bn' ? 'এক্সচেঞ্জ বুক করুন' : 'Lock Your Quote'}
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  {lang === 'bn' ? 'আপনার নাম *' : 'Full Name *'}
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম' : 'Your full name'}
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
                  {lang === 'bn'
                    ? 'কোন নতুন পণ্যটি নিতে চান? (ঐচ্ছিক)'
                    : 'Which product do you want to upgrade to? (Optional)'}
                </span>
                <input
                  type="text"
                  value={targetProduct}
                  onChange={(e) => setTargetProduct(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: অ্যাকশন ক্যামেরা / স্মার্টওয়াচ' : 'e.g. Action camera / smartwatch'}
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>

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
                    ? 'জমা হচ্ছে...'
                    : 'Submitting...'
                  : lang === 'bn'
                    ? 'ট্রেড-ইন রিকোয়েস্ট পাঠান'
                    : 'Submit Trade-In Request'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
