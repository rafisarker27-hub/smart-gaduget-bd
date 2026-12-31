import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Heart,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_TILES,
  HERO_BANNER_URL,
  formatCount,
  formatCurrency,
} from '../data/products';
import {
  Coupon,
  FilterCategory,
  Lang,
  Product,
  SortOption,
  StoreSettings,
  SubCategory,
} from '../types';
import { CategoryIcon } from './CategoryIcon';
import { FlashDealBanner } from './FlashDealBanner';
import { HomeBrandsSection } from './HomeBrandsSection';
import { HomeGuidesSection } from './HomeGuidesSection';
import { HomePreOrderSection } from './HomePreOrderSection';
import { HomeReelsSection } from './HomeReelsSection';
import { HomeShowcaseSections } from './HomeShowcaseSections';
import { HomeTrustSections } from './HomeTrustSections';
import { RevealOnScroll } from './RevealOnScroll';
import { TiltGlowCard } from './TiltGlowCard';
import { ZoomableImage } from './ZoomableImage';

interface HomePageProps {
  lang: Lang;
  products: Product[];
  coupons?: Coupon[];
  settings?: StoreSettings;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onOpenCatalog: (category?: FilterCategory, query?: string, subCat?: SubCategory | null) => void;
  onOpenCatalogWithBudget?: (maxPrice: number | null, sort?: SortOption) => void;
  onOpenProduct: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
  wishlistIds?: number[];
  compareIds?: number[];
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  recentlyViewedProducts?: Product[];
  onOpenTrack?: () => void;
  onOpenTradeIn?: () => void;
  onOpenWarranty?: () => void;
  onOpenImageSearch?: () => void;
  onSelectBrand?: (brandId: string) => void;
  onCopyCoupon?: (code: string) => void;
  showToast?: (msg: string) => void;
}

interface HeroSlide {
  id: string;
  badgeBn: string;
  badgeEn: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  ctaBn: string;
  ctaEn: string;
  img: string;
  targetCat: FilterCategory;
  targetSubCat: SubCategory | null;
}

export function HomePage({
  lang,
  products,
  coupons = [],
  settings,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenCatalog,
  onOpenCatalogWithBudget,
  onOpenProduct,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  compareIds = [],
  onToggleWishlist,
  onToggleCompare,
  recentlyViewedProducts = [],
  onOpenTrack,
  onOpenTradeIn,
  onOpenWarranty,
  onOpenImageSearch,
  onSelectBrand,
  onCopyCoupon,
  showToast,
}: HomePageProps) {
  const featuredProducts = products.filter((p) => p.featuredOnHome).slice(0, 8);
  const firstProduct = products[0];

  const heroSlides: HeroSlide[] = useMemo(
    () => [
      {
        id: 'flagship',
        badgeBn: 'নতুন কালেকশন ২০২৬',
        badgeEn: 'New Arrivals 2026',
        titleBn: 'স্মার্ট গ্যাজেট, স্মার্ট জীবন',
        titleEn: 'Smarter Choice, Better Life',
        descBn:
          'মোবাইল ফোন, অ্যাকশন ক্যামেরা, ইয়ারফোন, আইফোন ব্যাক পার্ট, স্মার্টওয়াচ ও গ্যাজেট—সব এখন এক জায়গায়, অফিসিয়াল ওয়ারেন্টিসহ।',
        descEn:
          'Shop smartphones, action cameras, wired earphones, iPhone back glass parts, smartwatches, and everyday tech with fast nationwide delivery.',
        ctaBn: `সব ${formatCount(products.length, 'bn')}টি পণ্য দেখুন`,
        ctaEn: `Shop All ${products.length} Products`,
        img: HERO_BANNER_URL,
        targetCat: 'all',
        targetSubCat: null,
      },
      {
        id: 'mobile',
        badgeBn: 'স্মার্টফোন ও ফিচার ফোন',
        badgeEn: 'Smartphones & Mobiles',
        titleBn: 'বাজেট স্মার্টফোন ও দৈনন্দিন মোবাইল',
        titleEn: 'Smartphones & Daily Mobiles',
        descBn:
          'জনপ্রিয় ব্র্যান্ডের ৪জি স্মার্টফোন ও দীর্ঘ ব্যাটারি ব্যাকআপের ফিচার ফোন—সাশ্রয়ী দামে দ্রুত হোম ডেলিভারি।',
        descEn:
          'Explore value 4G smartphones and long-battery feature phones with reliable warranty and express delivery across Bangladesh.',
        ctaBn: 'মোবাইল কালেকশন দেখুন',
        ctaEn: 'Explore Mobiles',
        img: '/src/assets/images/prod_mobile_blue_1798689056375.jpg',
        targetCat: 'mobile',
        targetSubCat: 'mobile',
      },
      {
        id: 'camera',
        badgeBn: '৪কে অ্যাকশন ও ভ্লগিং',
        badgeEn: '4K Action & Vlogging',
        titleBn: 'অ্যাকশন ক্যামেরা ও মাউন্ট কিট',
        titleEn: 'Action Cameras & Mount Kits',
        descBn:
          'বাইক রাইডিং, ট্রাভেল ও ভ্লগিংয়ের জন্য ওয়াটারপ্রুফ ৪কে অ্যাকশন ক্যামেরা, হেলমেট মাউন্ট ও কমপ্লিট অ্যাক্সেসরিজ কিট।',
        descEn:
          'Capture every ride and trip with waterproof 4K action cameras, helmet mounts, and complete travel accessory kits.',
        ctaBn: 'অ্যাকশন ক্যামেরা দেখুন',
        ctaEn: 'Explore Action Cams',
        img: '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
        targetCat: 'camera',
        targetSubCat: 'action_camera',
      },
      {
        id: 'iphone_parts',
        badgeBn: 'আইফোন স্পেয়ার পার্টস',
        badgeEn: 'iPhone Spare Parts',
        titleBn: 'আইফোন ব্যাক গ্লাস ও রিপ্লেসমেন্ট পার্টস',
        titleEn: 'iPhone Back Glass & Parts',
        descBn:
          'আইফোন X থেকে 16 Pro Max পর্যন্ত OEM কোয়ালিটি ব্যাক গ্লাস, ক্যামেরা লেন্স রিং, ম্যাগসেফ কেস ও রিপেয়ার টুলস।',
        descEn:
          'Precision OEM rear glass panels, camera lens rings, MagSafe covers, and repair kits for iPhone X through 16 Pro Max.',
        ctaBn: 'আইফোন পার্টস দেখুন',
        ctaEn: 'Explore iPhone Parts',
        img: '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
        targetCat: 'iphone_parts',
        targetSubCat: 'iphone_back',
      },
      {
        id: 'audio',
        badgeBn: 'ক্রিস্টাল ক্লিয়ার অডিও',
        badgeEn: 'Wireless & Wired Audio',
        titleBn: 'ইয়ারফোন, ইয়ারবাডস ও হেডফোন',
        titleEn: 'Earphones, Earbuds & Headsets',
        descBn:
          'ডিপ বেস ওয়্যার্ড ইয়ারফোন, IEM মনিটর, ৪২dB ANC ইয়ারবাডস ও ওয়্যারলেস স্পিকার—অফিস, মিউজিক ও গেমিংয়ের জন্য সেরা।',
        descEn:
          'Enjoy deep bass wired earphones, IEM monitors, ANC wireless earbuds, and speakers for work, music, and gaming.',
        ctaBn: 'অডিও গ্যাজেট দেখুন',
        ctaEn: 'Explore Audio Gear',
        img: '/src/assets/images/prod_earbuds_1798612674004.jpg',
        targetCat: 'audio',
        targetSubCat: null,
      },
      {
        id: 'watch',
        badgeBn: 'বাজেট স্মার্টওয়াচ',
        badgeEn: 'Budget Smartwatches',
        titleBn: 'ব্লুটুথ কলিং ও অ্যামোলেড ডিসপ্লে',
        titleEn: 'BT Calling & AMOLED Style',
        descBn:
          'স্টাইলিশ রাউন্ড ও স্কয়ার কলিং স্মার্টওয়াচ—IP68 ওয়াটারপ্রুফ, হেলথ ট্র্যাকিং ও দীর্ঘ ব্যাটারি ব্যাকআপসহ।',
        descEn:
          'Pick from stylish round and square calling smartwatches with IP68 protection, health tracking, and multi-day battery life.',
        ctaBn: 'স্মার্টওয়াচ দেখুন',
        ctaEn: 'Explore Smartwatches',
        img: '/src/assets/images/prod_watch_round_1798612983949.jpg',
        targetCat: 'watch',
        targetSubCat: 'watch',
      },
    ],
    [products.length]
  );

  const trustItems = useMemo(
    () => [
      {
        icon: Truck,
        textBn: 'ঢাকায় ২৪ ঘণ্টায় এক্সপ্রেস ডেলিভারি',
        textEn: '24h Express Delivery in Dhaka',
      },
      {
        icon: ShieldCheck,
        textBn: '১০০% অরিজিনাল ও অফিসিয়াল ওয়ারেন্টি',
        textEn: '100% Authentic & Official Warranty',
      },
      {
        icon: CreditCard,
        textBn: 'ক্যাশ অন ডেলিভারি · বিকাশ · নগদ',
        textEn: 'Cash on Delivery · bKash · Nagad',
      },
      {
        icon: Sparkles,
        textBn: `মোবাইল, অ্যাকশন ক্যামেরা, ইয়ারফোন ও আইফোন ব্যাক পার্টসহ ${formatCount(products.length, 'bn')}+ পণ্য`,
        textEn: `${products.length}+ Products: Mobiles, Action Cams, Earphones & iPhone Parts`,
      },
    ],
    [products.length]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [isPaused, setIsPaused] = useState(false);

  // GPU-friendly scroll-linked Hero Parallax (zero React re-renders)
  const heroParallaxRef = useRef<HTMLElement | null>(null);
  const parallaxTextRef = useRef<HTMLDivElement | null>(null);
  const parallaxImageRef = useRef<HTMLDivElement | null>(null);
  const parallaxOrbARef = useRef<HTMLDivElement | null>(null);
  const parallaxOrbBRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const y = Math.min(260, Math.max(0, window.scrollY));
      if (parallaxTextRef.current) {
        parallaxTextRef.current.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
      }
      if (parallaxImageRef.current) {
        parallaxImageRef.current.style.transform = `translate3d(0, ${(y * -0.1).toFixed(1)}px, 0) scale(${(1 - y * 0.00018).toFixed(4)})`;
      }
      if (parallaxOrbARef.current) {
        parallaxOrbARef.current.style.transform = `translate3d(${(y * 0.12).toFixed(1)}px, ${(y * 0.24).toFixed(1)}px, 0)`;
      }
      if (parallaxOrbBRef.current) {
        parallaxOrbBRef.current.style.transform = `translate3d(${(y * -0.15).toFixed(1)}px, ${(y * -0.18).toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSlideDir('next');
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, isPaused]);

  const activeSlide = heroSlides[slideIdx];
  const slideAnimClass = slideDir === 'next' ? 'animate-slide-left' : 'animate-slide-right';

  const handlePrevSlide = () => {
    setSlideDir('prev');
    setSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextSlide = () => {
    setSlideDir('next');
    setSlideIdx((prev) => (prev + 1) % heroSlides.length);
  };

  const handleMobileSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  return (
    <main className="flex-1 overflow-x-clip">
      {/* Mobile View */}
      <div className="md:hidden flex flex-col gap-5 p-4">
        <form
          role="search"
          onSubmit={handleMobileSearch}
          className="animate-slide-down flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-4 pr-1.5 py-1.5 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-brand-sky"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search gadgets"
            placeholder={lang === 'bn' ? 'পণ্য খুঁজুন...' : 'Search gadgets...'}
            className="w-full border-0 bg-transparent p-0 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          {onOpenImageSearch && (
            <button
              type="button"
              onClick={onOpenImageSearch}
              aria-label={lang === 'bn' ? 'ছবি দিয়ে খুঁজুন' : 'Search by photo'}
              className="w-8 h-8 mr-1 rounded-full hover:bg-light-surface-container inline-flex items-center justify-center text-light-primary shrink-0 cursor-pointer"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Search"
            className="btn-shimmer inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        {/* Mobile Auto-Sliding Hero Card */}
        <section
          className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden relative shadow-sm"
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-brand-orange/15 blur-2xl animate-orb-float" />
          <div key={activeSlide.id} className={slideAnimClass}>
            <div className="w-full h-44 overflow-hidden">
              <ZoomableImage
                src={activeSlide.img}
                alt={activeSlide.titleEn}
                zoomScale={1.16}
                lang={lang}
                className="w-full h-full object-cover animate-ken-burns"
              />
            </div>
            <div className="p-4 flex flex-col gap-2 relative z-10">
              <span className="badge-gradient-live animate-float-gentle self-start px-2.5 py-0.5 rounded-full text-light-on-secondary font-label text-label-sm shadow-sm">
                {lang === 'bn' ? activeSlide.badgeBn : activeSlide.badgeEn}
              </span>
              <h1 className="font-headline text-display-lg-mobile text-light-on-surface text-balance">
                {lang === 'bn' ? activeSlide.titleBn : activeSlide.titleEn}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                {lang === 'bn' ? activeSlide.descBn : activeSlide.descEn}
              </p>
              <button
                type="button"
                onClick={() => onOpenCatalog(activeSlide.targetCat, '', activeSlide.targetSubCat)}
                className="btn-shimmer arrow-slide-group self-start mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
              >
                <span>{lang === 'bn' ? activeSlide.ctaBn : activeSlide.ctaEn}</span>
                <ArrowRight className="arrow-slide-icon w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="px-4 pb-3 flex items-center justify-between gap-2 relative z-10">
            <div className="flex items-center gap-1.5">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => {
                    setSlideDir(idx >= slideIdx ? 'next' : 'prev');
                    setSlideIdx(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-light-secondary' : 'w-2 bg-light-outline-variant'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevSlide}
                aria-label="Previous slide"
                className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-primary cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextSlide}
                aria-label="Next slide"
                className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-primary cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar animate-slide-right">
          <button
            type="button"
            onClick={() => onOpenCatalog('all')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
          >
            {lang === 'bn' ? 'সব' : 'All'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('mobile', '', 'mobile')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'মোবাইল' : 'Mobiles'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('camera', '', 'action_camera')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'অ্যাকশন ক্যাম' : 'Action Cam'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('audio', '', 'earphone')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'ইয়ারফোন' : 'Earphones'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('iphone_parts', '', 'iphone_back')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'আইফোন ব্যাক পার্ট' : 'iPhone Parts'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('watch')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'স্মার্টওয়াচ' : 'Watches'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('audio')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'ইয়ারবাডস' : 'Earbuds'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('power')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'পাওয়ার ব্যাংক' : 'Power'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('computing', '', 'keyboard')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'কিবোর্ড' : 'Keyboards'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('lifestyle', '', 'lamp')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'ল্যাম্প' : 'Lamps'}
          </button>
          <button
            type="button"
            onClick={() => onOpenCatalog('lifestyle', '', 'cooling')}
            className="shrink-0 px-3.5 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface cursor-pointer"
          >
            {lang === 'bn' ? 'কুলিং ফ্যান' : 'Coolers'}
          </button>
        </section>

        <div className="-mx-4">
          <FlashDealBanner
            lang={lang}
            totalProducts={products.length}
            dealProduct={featuredProducts[0] || firstProduct}
            onOpenDeal={(prod) => onOpenProduct(prod)}
            onOpenAllDeals={() => onOpenCatalog('all', '', null)}
          />
        </div>

        <section className="flex flex-col gap-3">
          <RevealOnScroll variant="up">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {lang === 'bn' ? 'জনপ্রিয় পণ্য' : 'Popular Gadgets'}
              </h2>
              <button
                type="button"
                onClick={() => onOpenCatalog('all')}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                {lang === 'bn' ? 'সব দেখুন' : 'View all'}
              </button>
            </div>
          </RevealOnScroll>
          <div className="grid grid-cols-2 gap-3 items-stretch">
            {featuredProducts.map((product, idx) => (
              <RevealOnScroll
                key={product.id}
                variant="scale"
                delay={Math.min(idx, 5) * 60}
                className="h-full"
              >
                <TiltGlowCard
                  as="article"
                  maxTilt={5}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-3 flex flex-col justify-between gap-2 group"
                >
                  <div className="flex flex-col gap-2">
                    <div className="relative w-full aspect-square rounded-md bg-light-surface-container-low overflow-hidden">
                      <button
                        type="button"
                        data-product-media
                        onClick={() => onOpenProduct(product)}
                        className="media-sheen relative w-full h-full block cursor-pointer"
                      >
                        <ZoomableImage
                          src={product.img}
                          alt={product.name}
                          zoomScale={1.32}
                          lang={lang}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1.5">
                        {onToggleWishlist && (
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product)}
                            aria-label={lang === 'bn' ? 'পছন্দের তালিকায় যোগ করুন' : 'Save to wishlist'}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              wishlistIds.includes(product.id)
                                ? 'bg-light-secondary text-white border-light-secondary'
                                : 'bg-light-surface-container-lowest/90 border-light-outline-variant text-light-primary'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${wishlistIds.includes(product.id) ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                        {onQuickView && (
                          <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            aria-label={lang === 'bn' ? 'দ্রুত দেখুন' : 'Quick view'}
                            className="w-8 h-8 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-primary flex items-center justify-center shadow-sm hover:bg-light-primary hover:text-light-on-primary transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="text-left font-title text-label-lg text-light-on-surface hover:text-light-primary cursor-pointer line-clamp-1"
                    >
                      {product.name}
                    </button>
                    <span className="font-title text-title-md text-light-primary tabular-nums">
                      {formatCurrency(product.price, lang)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      const media = e.currentTarget
                        .closest('article')
                        ?.querySelector<HTMLElement>('[data-product-media]');
                      onAddToCart(product, media || e.currentTarget);
                    }}
                    className="btn-shimmer w-full py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    {lang === 'bn' ? 'কার্টে যোগ' : 'Add'}
                  </button>
                </TiltGlowCard>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block">
        {/* Premium Auto-Sliding Hero Banner Carousel with Ambient Orbs & Scroll Parallax */}
        <section
          ref={heroParallaxRef}
          className="relative bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Ambient floating glow orbs with Parallax wrapper */}
          <div ref={parallaxOrbARef} className="pointer-events-none absolute -top-24 -left-24 will-change-transform">
            <div className="w-96 h-96 rounded-full bg-brand-sky/12 blur-3xl animate-orb-float" />
          </div>
          <div ref={parallaxOrbBRef} className="pointer-events-none absolute -bottom-28 right-10 will-change-transform">
            <div className="w-[28rem] h-[28rem] rounded-full bg-brand-orange/12 blur-3xl animate-orb-float-alt" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
            <div
              key={activeSlide.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div ref={parallaxTextRef} className="lg:col-span-6 will-change-transform">
                <div
                  className={`flex flex-col gap-5 ${
                    slideDir === 'next' ? 'animate-slide-right' : 'animate-slide-left'
                  }`}
                >
                <span className="badge-gradient-live animate-float-gentle self-start inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-light-on-secondary font-label text-label-md shadow-md">
                  <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? activeSlide.badgeBn : activeSlide.badgeEn}</span>
                </span>
                <h1 className="font-headline text-display-lg text-light-on-surface text-balance">
                  {lang === 'bn' ? activeSlide.titleBn : activeSlide.titleEn}
                </h1>
                <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                  {lang === 'bn' ? activeSlide.descBn : activeSlide.descEn}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCatalog(activeSlide.targetCat, '', activeSlide.targetSubCat)
                    }
                    className="btn-shimmer arrow-slide-group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-all duration-200 hover:shadow-lg cursor-pointer"
                  >
                    <span>{lang === 'bn' ? activeSlide.ctaBn : activeSlide.ctaEn}</span>
                    <ArrowRight className="arrow-slide-icon w-4 h-4" aria-hidden="true" />
                  </button>
                  {firstProduct && (
                    <button
                      type="button"
                      onClick={() => onOpenProduct(firstProduct)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container hover:border-brand-navy transition-all duration-200 cursor-pointer"
                    >
                      <span>{lang === 'bn' ? 'ফ্ল্যাশ ডিলস' : 'Flash Deals'}</span>
                    </button>
                  )}
                </div>
                </div>
              </div>

              <div ref={parallaxImageRef} className="lg:col-span-6 will-change-transform">
                <div className={slideAnimClass}>
                  <div className="hero-frame-glow media-sheen rounded-2xl overflow-hidden border border-white/80 bg-light-surface-container-lowest">
                    <ZoomableImage
                      src={activeSlide.img}
                      alt={activeSlide.titleEn}
                      zoomScale={1.14}
                      lang={lang}
                      wrapperClassName="w-full h-84"
                      className="w-full h-full object-cover animate-ken-burns"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Carousel Controls & Animated Progress Indicators */}
            <div className="mt-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {heroSlides.map((s, idx) => {
                  const active = idx === slideIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => {
                        setSlideDir(idx >= slideIdx ? 'next' : 'prev');
                        setSlideIdx(idx);
                      }}
                      className={`h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer relative ${
                        active
                          ? 'w-16 bg-light-outline-variant/80'
                          : 'w-3 bg-light-outline-variant/70 hover:bg-light-primary/50'
                      }`}
                    >
                      {active && (
                        <span
                          key={`${slideIdx}-${isPaused}`}
                          className={`block h-full w-full bg-light-secondary ${
                            isPaused ? '' : 'animate-slide-progress'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  aria-label={lang === 'bn' ? 'আগের স্লাইড' : 'Previous slide'}
                  className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy hover:scale-105 text-light-primary flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  aria-label={lang === 'bn' ? 'পরবর্তী স্লাইড' : 'Next slide'}
                  className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy hover:scale-105 text-light-primary flex items-center justify-center transition-all cursor-pointer shadow-xs"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Smooth Trust Marquee Ticker */}
        <div className="marquee-wrap bg-light-primary text-light-on-primary py-2.5 overflow-hidden border-b border-light-primary-container">
          <div className="animate-marquee flex items-center gap-10 pr-10">
            {[...trustItems, ...trustItems, ...trustItems].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                  <Icon className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md tracking-wide">
                    {lang === 'bn' ? item.textBn : item.textEn}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Flash Deal Countdown, Animated Stock Bar & Count-Up Stats Strip */}
        <FlashDealBanner
          lang={lang}
          totalProducts={products.length}
          dealProduct={featuredProducts[0] || firstProduct}
          onOpenDeal={(prod) => onOpenProduct(prod)}
          onOpenAllDeals={() => onOpenCatalog('all', '', null)}
        />

        {/* Product Categories with Scroll Reveal & Interactive Icon Flip */}
        <section className="max-w-7xl mx-auto px-6 py-10">
          <RevealOnScroll variant="up">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'জনপ্রিয় ক্যাটাগরি' : 'Shop by Category'}
                </h2>
                <span className="heading-accent-bar" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={() => onOpenCatalog('all')}
                className="inline-flex items-center gap-1 font-label text-label-lg text-light-primary hover:underline cursor-pointer"
              >
                <span>{lang === 'bn' ? 'সব দেখুন' : 'View all'}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
            {CATEGORY_TILES.map((cat, idx) => {
              const liveCount = products.filter((p) => p.subCat === cat.id).length;
              return (
                <RevealOnScroll key={cat.id} variant="scale" delay={Math.min(idx, 11) * 45} className="h-full">
                  <TiltGlowCard
                    maxTilt={8}
                    glowColor="rgba(249, 115, 22, 0.16)"
                    borderGlow="rgba(14, 165, 233, 0.42)"
                    className="h-full rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenCatalog(cat.filterCat, '', cat.id)}
                      className="cat-card w-full h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col items-center text-center gap-2 hover:border-brand-navy hover:bg-light-surface-container-low transition-colors cursor-pointer"
                    >
                      <div className="cat-icon-wrap w-12 h-12 rounded-full bg-light-surface-container flex items-center justify-center text-light-primary">
                        <CategoryIcon id={cat.id} className="w-6 h-6" />
                      </div>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {lang === 'bn' ? cat.nameBn : cat.nameEn}
                      </h3>
                      <span className="font-body text-label-md text-light-on-surface-variant tabular-nums">
                        {lang === 'bn'
                          ? `${formatCount(liveCount, 'bn')}টি পণ্য`
                          : `${liveCount} items`}
                      </span>
                    </button>
                  </TiltGlowCard>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* Featured Products with Scroll Reveal, Glossy Sheen & Hover Lift */}
        <section className="max-w-7xl mx-auto px-6 pb-14">
          <RevealOnScroll variant="up">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'সেরা বিক্রিত স্মার্ট গ্যাজেট' : 'Bestselling Smart Gadgets'}
                </h2>
                <span className="heading-accent-bar mb-2" aria-hidden="true" />
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {lang === 'bn'
                    ? 'মোবাইল, অ্যাকশন ক্যামেরা, ইয়ারফোন, আইফোন ব্যাক পার্ট ও সেরা অরিজিনাল গ্যাজেটসমূহ'
                    : 'Top-rated mobiles, action cameras, earphones, iPhone back parts, and authentic gadgets'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCatalog('all', '', null)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg text-light-on-surface hover:bg-light-surface-container hover:border-brand-navy transition-all cursor-pointer"
              >
                <span>
                  {lang === 'bn'
                    ? `সকল ${formatCount(products.length, 'bn')}টি পণ্য ও ফিল্টার`
                    : `Filter All ${products.length} Products`}
                </span>
              </button>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {featuredProducts.map((product, idx) => (
              <RevealOnScroll
                key={product.id}
                variant="scale"
                delay={Math.min(idx, 7) * 65}
                className="h-full"
              >
                <TiltGlowCard
                  as="article"
                  maxTilt={5.5}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-brand-navy group"
                >
                  <div className="flex flex-col gap-3">
                    <div className="relative w-full aspect-square rounded-lg bg-light-surface-container-low overflow-hidden">
                      <button
                        type="button"
                        data-product-media
                        onClick={() => onOpenProduct(product)}
                        className="media-sheen relative w-full h-full block cursor-pointer"
                      >
                        <ZoomableImage
                          src={product.img}
                          alt={product.detailTitle}
                          zoomScale={1.32}
                          lang={lang}
                          className="w-full h-full object-cover"
                        />
                        {product.badgeBn && (
                          <span
                            className={`pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full font-label text-label-sm shadow-xs ${
                              product.badgeTone === 'primary'
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-secondary text-light-on-secondary'
                            }`}
                          >
                            {lang === 'bn' ? product.badgeBn : product.badgeEn}
                          </span>
                        )}
                      </button>
                      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col items-end gap-1.5">
                        {onToggleWishlist && (
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product)}
                            aria-label={lang === 'bn' ? 'পছন্দের তালিকায় যোগ করুন' : 'Save to wishlist'}
                            className={`w-8 h-8 rounded-full border backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              wishlistIds.includes(product.id)
                                ? 'bg-light-secondary text-white border-light-secondary'
                                : 'bg-light-surface-container-lowest/92 text-light-primary border-light-outline-variant hover:border-light-secondary hover:text-light-secondary'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${wishlistIds.includes(product.id) ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        )}
                        {onToggleCompare && (
                          <button
                            type="button"
                            onClick={() => onToggleCompare(product)}
                            aria-label={lang === 'bn' ? 'তুলনায় যোগ করুন' : 'Compare product'}
                            className={`w-8 h-8 rounded-full border backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              compareIds.includes(product.id)
                                ? 'bg-brand-sky text-white border-brand-sky'
                                : 'bg-light-surface-container-lowest/92 text-light-primary border-light-outline-variant hover:border-brand-sky'
                            }`}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {onQuickView && (
                          <button
                            type="button"
                            onClick={() => onQuickView(product)}
                            className="w-8 h-8 rounded-full bg-light-surface-container-lowest/92 backdrop-blur-sm border border-light-outline-variant text-light-primary shadow-sm flex items-center justify-center opacity-90 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 hover:bg-light-primary hover:text-light-on-primary transition-all cursor-pointer"
                            aria-label={lang === 'bn' ? `${product.name} দ্রুত দেখুন` : `Quick view ${product.name}`}
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {lang === 'bn' ? product.categoryLabelBn : product.categoryLabelEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary cursor-pointer transition-colors"
                      >
                        {product.name}
                      </button>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {lang === 'bn' ? product.shortDescBn : product.shortDescEn}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-title text-title-lg text-light-primary tabular-nums">
                        {formatCurrency(product.price, lang)}
                      </span>
                      {product.originalPrice && (
                        <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                          {formatCurrency(product.originalPrice, lang)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        const media = e.currentTarget
                          .closest('article')
                          ?.querySelector<HTMLElement>('[data-product-media]');
                        onAddToCart(product, media || e.currentTarget);
                      }}
                      className="btn-shimmer w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                      <span>{lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </TiltGlowCard>
              </RevealOnScroll>
            ))}
          </div>
        </section>

      </div>

      {/* Shared Long Editorial & Discovery Sections (Mobile + Desktop) */}
      {(onOpenTradeIn || onOpenWarranty || onOpenImageSearch) && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {onOpenTradeIn && (
              <button
                type="button"
                onClick={onOpenTradeIn}
                className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="w-11 h-11 rounded-xl bg-brand-orange/15 text-light-secondary flex items-center justify-center shrink-0">
                  <ArrowLeftRight className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md text-light-on-surface">
                    {lang === 'bn' ? 'পুরোনো ফোন এক্সচেঞ্জ' : 'Trade-In Calculator'}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                    {lang === 'bn' ? 'তাৎক্ষণিক এক্সচেঞ্জ মূল্য জানুন' : 'Estimate old device value now'}
                  </p>
                </div>
              </button>
            )}
            {onOpenImageSearch && (
              <button
                type="button"
                onClick={onOpenImageSearch}
                className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="w-11 h-11 rounded-xl bg-brand-sky/15 text-brand-sky flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md text-light-on-surface">
                    {lang === 'bn' ? 'ছবি দিয়ে পণ্য খুঁজুন' : 'AI Photo Search'}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                    {lang === 'bn' ? 'ছবি তুলে সাথে সাথে ম্যাচিং গ্যাজেট দেখুন' : 'Snap a photo to find matching gear'}
                  </p>
                </div>
              </button>
            )}
            {onOpenWarranty && (
              <button
                type="button"
                onClick={onOpenWarranty}
                className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy p-4 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
              >
                <span className="w-11 h-11 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-title text-title-md text-light-on-surface">
                    {lang === 'bn' ? 'ওয়ারেন্টি ও সিরিয়াল চেক' : 'Warranty Checker'}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                    {lang === 'bn' ? 'অর্ডার আইডি দিয়ে মেয়াদ যাচাই করুন' : 'Verify serial & remaining days'}
                  </p>
                </div>
              </button>
            )}
          </div>
        </section>
      )}

      {onSelectBrand && (
        <HomeBrandsSection
          lang={lang}
          products={products}
          onSelectBrand={onSelectBrand}
        />
      )}

      <HomeShowcaseSections
        lang={lang}
        products={products}
        coupons={coupons}
        wishlistIds={wishlistIds}
        compareIds={compareIds}
        onToggleWishlist={onToggleWishlist}
        onToggleCompare={onToggleCompare}
        onOpenCatalog={onOpenCatalog}
        onOpenCatalogWithBudget={onOpenCatalogWithBudget}
        onOpenProduct={onOpenProduct}
        onQuickView={onQuickView}
        onAddToCart={onAddToCart}
        onCopyCoupon={onCopyCoupon}
      />

      <HomeReelsSection
        lang={lang}
        products={products}
        onOpenProduct={onOpenProduct}
        onAddToCart={onAddToCart}
      />

      <HomePreOrderSection lang={lang} onSuccess={showToast} />

      <HomeGuidesSection lang={lang} onOpenCatalog={onOpenCatalog} />

      <HomeTrustSections
        lang={lang}
        products={products}
        settings={settings}
        onOpenCatalog={onOpenCatalog}
        onOpenProduct={onOpenProduct}
        onOpenTrack={onOpenTrack}
      />

      {/* Recently Viewed Products */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-14">
          <RevealOnScroll variant="up">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'আপনি সম্প্রতি দেখেছেন' : 'Recently Viewed'}
                </h2>
                <span className="heading-accent-bar" aria-hidden="true" />
              </div>
            </div>
          </RevealOnScroll>
          <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 no-scrollbar">
            {recentlyViewedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenProduct(item)}
                className="shrink-0 w-40 md:w-48 text-left rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3 hover:border-brand-navy transition-colors cursor-pointer flex flex-col gap-2"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden bg-light-surface-container-low">
                  <ZoomableImage
                    src={item.img}
                    alt={item.name}
                    zoomScale={1.2}
                    lang={lang}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-title text-label-md md:text-label-lg text-light-on-surface truncate">
                  {item.name}
                </span>
                <span className="font-title text-title-md text-light-primary tabular-nums">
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
