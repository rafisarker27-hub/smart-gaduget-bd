import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Play, ShoppingCart, Sparkles, X } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, Product } from '../types';
import { RevealOnScroll } from './RevealOnScroll';

interface HomeReelsSectionProps {
  lang: Lang;
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
}

interface ReelMeta {
  id: string;
  subCatMatch: string;
  duration: string;
  badgeBn: string;
  badgeEn: string;
  captionBn: string;
  captionEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
}

const REEL_TEMPLATES: ReelMeta[] = [
  {
    id: 'reel-camera',
    subCatMatch: 'action_camera',
    duration: '0:42',
    badgeBn: 'আনবক্সিং রিল',
    badgeEn: 'Unboxing',
    captionBn: 'বাইক রাইডের জন্য 4K অ্যাকশন ক্যামেরা কিট টেস্ট',
    captionEn: '4K Action Camera mount kit field test',
    highlightsBn: ['EIS স্ট্যাবিলাইজেশন ডেমো', 'হেলমেট মাউন্ট ও ওয়াটারপ্রুফ কেস বক্সে', 'ডে ও নাইট শট স্যাম্পল'],
    highlightsEn: ['EIS stabilization demo', 'Helmet mount & waterproof case included', 'Day & night sample view'],
  },
  {
    id: 'reel-iphone',
    subCatMatch: 'iphone_back',
    duration: '0:35',
    badgeBn: 'পার্টস ক্লোজআপ',
    badgeEn: 'Close-Up',
    captionBn: 'iPhone ব্যাক গ্লাস OEM ফিনিশ ও ম্যাগসেফ রিং',
    captionEn: 'iPhone back glass OEM finish & MagSafe check',
    highlightsBn: ['বিগ-হোল ক্যামেরা কাটআউট', 'অরিজিনাল ম্যাট/গ্লস টেক্সচার', 'সঠিক ফিটমেন্ট কোয়ালিটি'],
    highlightsEn: ['Big-hole camera bezel cutout', 'Factory-grade matte/gloss finish', 'Precision frame fitment'],
  },
  {
    id: 'reel-earbuds',
    subCatMatch: 'earbuds',
    duration: '0:29',
    badgeBn: 'সাউন্ড চেক',
    badgeEn: 'Sound Test',
    captionBn: 'ANC ইয়ারবাডস নয়েজ ক্যান্সেলেশন ও কল কোয়ালিটি',
    captionEn: 'ANC earbuds bass & outdoor call clarity test',
    highlightsBn: ['ডুয়াল মাইক ENC কল ডেমো', 'লো-ল্যাটেন্সি গেমিং মোড', 'পকেট-সাইজ চার্জিং কেস'],
    highlightsEn: ['Dual-mic ENC call test', 'Low-latency gaming mode', 'Compact fast-charge case'],
  },
  {
    id: 'reel-watch',
    subCatMatch: 'watch',
    duration: '0:38',
    badgeBn: 'হ্যান্ডস-অন',
    badgeEn: 'Hands-On',
    captionBn: 'AMOLED কলিং স্মার্টওয়াচ ডিসপ্লে ও স্ট্র্যাপ লুক',
    captionEn: 'AMOLED calling smartwatch brightness & straps',
    highlightsBn: ['উজ্জ্বল আউটডোর ডিসপ্লে', 'সরাসরি ব্লুটুথ কল ও নোটিফিকেশন', 'IP68 ওয়াটারপ্রুফ টেস্ট'],
    highlightsEn: ['Bright outdoor visibility', 'Bluetooth calling & alerts', 'IP68 splash resistance'],
  },
];

export function HomeReelsSection({
  lang,
  products,
  onOpenProduct,
  onAddToCart,
}: HomeReelsSectionProps) {
  const [activeReelIdx, setActiveReelIdx] = useState<number | null>(null);

  const reels = useMemo(() => {
    return REEL_TEMPLATES.map((tpl) => {
      const matched =
        products.find((p) => p.subCat === tpl.subCatMatch && p.inStock) ||
        products.find((p) => p.subCat === tpl.subCatMatch) ||
        products[0];
      return { meta: tpl, product: matched };
    }).filter((r) => Boolean(r.product));
  }, [products]);

  const activeReel = activeReelIdx !== null ? reels[activeReelIdx] : null;

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pb-14">
      <RevealOnScroll variant="up">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-orange uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'শপেবল আনবক্সিং রিলস' : 'Shoppable Demo Reels'}</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn'
                ? 'দেখুন, পছন্দ করুন ও সাথে সাথে অর্ডার করুন'
                : 'Watch Quick Highlights & Shop Instantly'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {reels.map(({ meta, product }, idx) => (
          <RevealOnScroll key={meta.id} variant="scale" delay={idx * 60}>
            <div className="relative rounded-2xl overflow-hidden border border-light-outline-variant bg-slate-900 aspect-[9/14] group shadow-sm">
              <img
                src={product.img}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700 animate-ken-burns"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30" />

              {/* Top Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary text-white font-label text-[11px] shadow-sm">
                  {lang === 'bn' ? meta.badgeBn : meta.badgeEn}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-black/55 text-white font-mono text-[11px] backdrop-blur-xs">
                  {meta.duration}
                </span>
              </div>

              {/* Play Button Trigger */}
              <button
                type="button"
                onClick={() => setActiveReelIdx(idx)}
                aria-label={lang === 'bn' ? `${product.name} প্রিভিউ দেখুন` : `Preview ${product.name}`}
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
              >
                <span className="w-12 h-12 rounded-full bg-white/90 text-light-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                </span>
              </button>

              {/* Bottom Shoppable Bar */}
              <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-2">
                <p className="font-title text-label-md text-white leading-snug line-clamp-2 drop-shadow-sm">
                  {lang === 'bn' ? meta.captionBn : meta.captionEn}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/20">
                  <div className="min-w-0">
                    <p className="font-label text-[11px] text-white/80 truncate">{product.name}</p>
                    <p className="font-title text-label-md text-amber-300 tabular-nums">
                      {formatCurrency(product.price, lang)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(product, e.currentTarget);
                    }}
                    aria-label={lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to cart'}
                    className="w-8 h-8 rounded-full bg-light-secondary text-white flex items-center justify-center shrink-0 hover:opacity-90 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        ))}
      </div>

      {/* Interactive Reel Preview Modal */}
      {activeReel && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveReelIdx(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-in w-full max-w-xl rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-2xl grid grid-cols-1 sm:grid-cols-12"
          >
            <div className="sm:col-span-6 relative bg-black aspect-[4/5] sm:aspect-auto">
              <img
                src={activeReel.product.img}
                alt={activeReel.product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-ken-burns"
              />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-light-secondary text-white font-label text-label-sm">
                {lang === 'bn' ? activeReel.meta.badgeBn : activeReel.meta.badgeEn} · {activeReel.meta.duration}
              </span>
            </div>

            <div className="sm:col-span-6 p-5 flex flex-col justify-between gap-4 relative">
              <button
                type="button"
                aria-label="Close reel"
                onClick={() => setActiveReelIdx(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex flex-col gap-3 pr-8">
                <h3 className="font-headline text-title-lg text-light-on-surface leading-snug">
                  {lang === 'bn' ? activeReel.meta.captionBn : activeReel.meta.captionEn}
                </h3>
                <p className="font-title text-label-lg text-light-primary">
                  {activeReel.product.name} — {formatCurrency(activeReel.product.price, lang)}
                </p>
                <ul className="flex flex-col gap-2 pt-1">
                  {(lang === 'bn' ? activeReel.meta.highlightsBn : activeReel.meta.highlightsEn).map(
                    (pt, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 font-body text-body-md text-light-on-surface-variant"
                      >
                        <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(activeReel.product);
                    setActiveReelIdx(null);
                  }}
                  className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-light-secondary text-white font-label text-label-md cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'এখনই কার্টে যোগ করুন' : 'Add to Cart Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const p = activeReel.product;
                    setActiveReelIdx(null);
                    onOpenProduct(p);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg border border-light-outline-variant font-label text-label-md text-light-primary hover:border-brand-navy cursor-pointer"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
