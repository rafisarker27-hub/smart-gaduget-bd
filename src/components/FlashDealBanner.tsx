import { useEffect, useState } from 'react';
import { ArrowRight, Flame, ShieldCheck, Sparkles, Truck, Zap } from 'lucide-react';
import { CATEGORY_TILES, formatCount, formatCurrency } from '../data/products';
import { Lang, Product } from '../types';
import { CountUpNumber } from './CountUpNumber';
import { RevealOnScroll } from './RevealOnScroll';
import { SafeImage } from './SafeImage';

interface FlashDealBannerProps {
  lang: Lang;
  totalProducts: number;
  dealProduct?: Product;
  onOpenDeal: (product: Product) => void;
  onOpenAllDeals: () => void;
}

function getSecondsLeftToday(): number {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(23, 59, 59, 999);
  const diff = Math.max(3600, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  return diff;
}

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function FlashDealBanner({
  lang,
  totalProducts,
  dealProduct,
  onOpenDeal,
  onOpenAllDeals,
}: FlashDealBannerProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(getSecondsLeftToday);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : getSecondsLeftToday()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const digits = [
    { labelBn: 'ঘণ্টা', labelEn: 'HRS', val: padTwo(hours), key: `h-${hours}` },
    { labelBn: 'মিনিট', labelEn: 'MIN', val: padTwo(minutes), key: `m-${minutes}` },
    { labelBn: 'সেকেন্ড', labelEn: 'SEC', val: padTwo(seconds), key: `s-${seconds}` },
  ];

  const stats = [
    {
      icon: Sparkles,
      target: totalProducts,
      suffix: '+',
      labelBn: 'বাজেট গ্যাজেট',
      labelEn: 'Budget Gadgets',
    },
    {
      icon: Zap,
      target: CATEGORY_TILES.length,
      suffix: '',
      labelBn: 'জনপ্রিয় ক্যাটাগরি',
      labelEn: 'Categories',
    },
    {
      icon: Truck,
      target: 24,
      suffix: lang === 'bn' ? ' ঘণ্টা' : 'h',
      labelBn: 'ঢাকায় ডেলিভারি',
      labelEn: 'Dhaka Delivery',
    },
    {
      icon: ShieldCheck,
      target: 100,
      suffix: '%',
      labelBn: 'অরিজিনাল পণ্য',
      labelEn: 'Authentic Gear',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-5">
      {/* Live Flash Deal Countdown Strip */}
      <RevealOnScroll variant="up">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-light-primary via-light-primary-container to-brand-navy text-light-on-primary p-5 md:p-6 shadow-xl border border-white/10">
          {/* Ambient glow accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-brand-orange/25 blur-3xl animate-orb-float"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 w-52 h-52 rounded-full bg-brand-sky/20 blur-3xl animate-orb-float-alt"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Title & Live Stock Bar */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full badge-gradient-live text-light-on-secondary font-label text-label-sm shadow-sm">
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'আজকের ফ্ল্যাশ ডিল' : "Today's Flash Deal"}</span>
              </div>
              <h2 className="font-headline text-headline-md md:text-[1.75rem] leading-tight text-white">
                {lang === 'bn'
                  ? 'সীমিত সময়ের জন্য সেরা ছাড়!'
                  : 'Limited-Time Mega Savings!'}
              </h2>

              {/* Animated Live Stock Bar */}
              <div className="flex flex-col gap-1.5 max-w-sm">
                <div className="flex items-center justify-between text-label-sm font-label text-white/85">
                  <span>
                    {lang === 'bn' ? 'অফার স্টক প্রায় শেষ' : 'Selling fast today'}
                  </span>
                  <span className="tabular-nums text-brand-orange font-semibold">
                    {lang === 'bn' ? `${formatCount(82, 'bn')}% বিক্রি হয়েছে` : '82% claimed'}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="stock-bar-fill h-full rounded-full"
                    style={{ width: '82%' }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            {/* Countdown Timer Digits */}
            <div className="lg:col-span-4 flex items-center justify-start lg:justify-center gap-2.5 md:gap-3">
              {digits.map((d, i) => (
                <div key={d.labelEn} className="flex items-center gap-2.5 md:gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <div className="min-w-[54px] md:min-w-[62px] h-14 md:h-16 rounded-xl bg-white/12 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-inner overflow-hidden">
                      <span
                        key={d.key}
                        className="animate-digit-flip font-headline text-2xl md:text-3xl text-white tabular-nums"
                      >
                        {lang === 'bn' ? formatCount(Number(d.val), 'bn').padStart(2, '০') : d.val}
                      </span>
                    </div>
                    <span className="font-label text-[11px] tracking-wider text-white/75">
                      {lang === 'bn' ? d.labelBn : d.labelEn}
                    </span>
                  </div>
                  {i < digits.length - 1 && (
                    <span className="text-brand-orange font-headline text-2xl -mt-5 animate-pulse" aria-hidden="true">
                      :
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Featured Deal Mini Card / CTA */}
            <div className="lg:col-span-3 flex flex-col gap-2.5">
              {dealProduct ? (
                <button
                  type="button"
                  onClick={() => onOpenDeal(dealProduct)}
                  className="group w-full flex items-center gap-3 p-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 backdrop-blur-md text-left transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0">
                    <SafeImage
                      src={dealProduct.img}
                      alt={dealProduct.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block font-title text-label-md text-white truncate">
                      {dealProduct.name}
                    </span>
                    <span className="block font-headline text-label-lg text-brand-orange tabular-nums">
                      {formatCurrency(dealProduct.price, lang)}
                    </span>
                  </div>
                </button>
              ) : null}
              <button
                type="button"
                onClick={onOpenAllDeals}
                className="btn-shimmer arrow-slide-group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand-orange hover:bg-light-secondary-container text-white font-label text-label-md transition-colors cursor-pointer"
              >
                <span>{lang === 'bn' ? 'সব ডিল দেখুন' : 'Shop Flash Deals'}</span>
                <ArrowRight className="arrow-slide-icon w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </RevealOnScroll>

      {/* Scroll-Triggered Count-Up Stats Strip */}
      <RevealOnScroll variant="scale" delay={80}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.labelEn}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-4 py-3.5 md:py-4 flex items-center gap-3 hover:border-brand-navy transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary shrink-0">
                  <Icon className="w-5 h-5 text-brand-orange" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="font-headline text-xl md:text-2xl text-light-primary leading-tight">
                    <CountUpNumber target={stat.target} suffix={stat.suffix} lang={lang} />
                  </div>
                  <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                    {lang === 'bn' ? stat.labelBn : stat.labelEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </RevealOnScroll>
    </section>
  );
}
