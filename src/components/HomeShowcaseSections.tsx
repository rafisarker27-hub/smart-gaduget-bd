import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Heart,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import {
  Coupon,
  FilterCategory,
  Lang,
  Product,
  SortOption,
  SubCategory,
} from '../types';
import { RevealOnScroll } from './RevealOnScroll';
import { TiltGlowCard } from './TiltGlowCard';
import { ZoomableImage } from './ZoomableImage';

interface HomeShowcaseSectionsProps {
  lang: Lang;
  products: Product[];
  coupons: Coupon[];
  wishlistIds: number[];
  compareIds: number[];
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  onOpenCatalog: (category?: FilterCategory, query?: string, subCat?: SubCategory | null) => void;
  onOpenCatalogWithBudget?: (maxPrice: number | null, sort?: SortOption) => void;
  onOpenProduct: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
  onCopyCoupon?: (code: string) => void;
}

interface TabDef {
  id: FilterCategory;
  labelBn: string;
  labelEn: string;
}

const EXPLORER_TABS: TabDef[] = [
  { id: 'mobile', labelBn: 'মোবাইল', labelEn: 'Mobiles' },
  { id: 'camera', labelBn: 'অ্যাকশন ক্যামেরা', labelEn: 'Action Cams' },
  { id: 'audio', labelBn: 'অডিও ও ইয়ারফোন', labelEn: 'Audio' },
  { id: 'iphone_parts', labelBn: 'আইফোন পার্টস', labelEn: 'iPhone Parts' },
  { id: 'watch', labelBn: 'স্মার্টওয়াচ', labelEn: 'Watches' },
  { id: 'power', labelBn: 'পাওয়ার ও চার্জার', labelEn: 'Power' },
];

export function HomeShowcaseSections({
  lang,
  products,
  coupons,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onOpenCatalog,
  onOpenCatalogWithBudget,
  onOpenProduct,
  onQuickView,
  onAddToCart,
  onCopyCoupon,
}: HomeShowcaseSectionsProps) {
  const [activeTab, setActiveTab] = useState<FilterCategory>('mobile');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const tabbedProducts = useMemo(() => {
    const filtered = products.filter((p) => p.cat === activeTab);
    return filtered.slice(0, 8);
  }, [products, activeTab]);

  const budgetCounts = useMemo(
    () => ({
      under500: products.filter((p) => p.price <= 500).length,
      under1000: products.filter((p) => p.price <= 1000).length,
      under2500: products.filter((p) => p.price <= 2500).length,
      premium: products.filter((p) => p.price >= 5000).length,
    }),
    [products]
  );

  const handleCopy = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {
        // Fallback silently
      });
    }
    setCopiedCode(code);
    onCopyCoupon?.(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2200);
  };

  const budgetTiers = [
    {
      id: 'under500',
      titleBn: '৳৫০০ এর নিচে',
      titleEn: 'Under ৳500',
      subBn: 'ক্যাবল, কেস, ইয়ারফোন ও পার্টস',
      subEn: 'Cables, cases, earphones & spares',
      count: budgetCounts.under500,
      maxPrice: 500 as number | null,
      sort: 'low' as SortOption,
      tone: 'bg-light-surface-container-lowest border-light-outline-variant hover:border-brand-navy',
      accentText: 'text-light-primary',
      img: '/src/assets/images/prod_braided_cable_1798689086189.jpg',
    },
    {
      id: 'under1000',
      titleBn: '৳১,০০০ এর নিচে',
      titleEn: 'Under ৳1,000',
      subBn: 'বেস্ট ভ্যালু ডেইলি গ্যাজেট',
      subEn: 'Best value everyday essentials',
      count: budgetCounts.under1000,
      maxPrice: 1000 as number | null,
      sort: 'low' as SortOption,
      tone: 'bg-light-surface-container-low border-light-outline-variant hover:border-brand-sky',
      accentText: 'text-brand-navy',
      img: '/src/assets/images/prod_wired_earphone_1798689057289.jpg',
    },
    {
      id: 'under2500',
      titleBn: '৳২,৫০০ এর নিচে',
      titleEn: 'Under ৳2,500',
      subBn: 'স্মার্টওয়াচ, ইয়ারবাডস ও পাওয়ার ব্যাংক',
      subEn: 'Watches, earbuds & power banks',
      count: budgetCounts.under2500,
      maxPrice: 2500 as number | null,
      sort: 'featured' as SortOption,
      tone: 'bg-light-surface-container-lowest border-light-outline-variant hover:border-brand-orange',
      accentText: 'text-light-secondary',
      img: '/src/assets/images/prod_earbuds_white_1798612984599.jpg',
    },
    {
      id: 'premium',
      titleBn: 'প্রিমিয়াম কালেকশন',
      titleEn: 'Flagship & Pro',
      subBn: 'স্মার্টফোন ও ৪কে অ্যাকশন ক্যামেরা',
      subEn: 'Smartphones & 4K action cameras',
      count: budgetCounts.premium,
      maxPrice: null,
      sort: 'high' as SortOption,
      tone: 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container',
      accentText: 'text-brand-orange',
      img: '/src/assets/images/prod_mobile_black_1798689056215.jpg',
      dark: true,
    },
  ];

  const lookbooks = [
    {
      id: 'vlog',
      kickerBn: 'ক্রিয়েটর সেটআপ',
      kickerEn: 'Creator Setup',
      titleBn: 'ভ্লগিং ও বাইক রাইড কিট',
      titleEn: 'Vlogging & Ride Kit',
      descBn: '৪কে ওয়াটারপ্রুফ অ্যাকশন ক্যামেরা, হেলমেট মাউন্ট, ওয়্যারলেস মাইক ও ট্রাইপড।',
      descEn: '4K waterproof action cams, helmet mounts, wireless mics, and tripods.',
      ctaBn: 'ক্যামেরা কালেকশন',
      ctaEn: 'Shop Cameras',
      img: '/src/assets/images/prod_action_camera_1798689058523.jpg',
      cat: 'camera' as FilterCategory,
      subCat: 'action_camera' as SubCategory,
    },
    {
      id: 'desk',
      kickerBn: 'অফিস ও স্টাডি',
      kickerEn: 'Work & Study',
      titleBn: 'মিনিমাল ডেস্ক সেটআপ',
      titleEn: 'Minimal Desk Setup',
      descBn: 'মেকানিক্যাল কিবোর্ড, অ্যালুমিনিয়াম USB-C হাব ও স্মার্ট এলইডি ডেস্ক ল্যাম্প।',
      descEn: 'Mechanical keyboards, aluminum USB-C hubs, and smart LED desk lamps.',
      ctaBn: 'কম্পিউটিং গিয়ার',
      ctaEn: 'Shop Desk Gear',
      img: '/src/assets/images/prod_keyboard_mouse_1798613202815.jpg',
      cat: 'computing' as FilterCategory,
      subCat: null,
    },
    {
      id: 'daily',
      kickerBn: 'যাত্রা ও মিউজিক',
      kickerEn: 'Daily Commute',
      titleBn: 'মিউজিক ও পাওয়ার কমবো',
      titleEn: 'Music & Power Combo',
      descBn: 'ANC ইয়ারবাডস, ২০,০০০mAh ফাস্ট পাওয়ার ব্যাংক ও পোর্টেবল মিনি স্পিকার।',
      descEn: 'ANC earbuds, 20,000mAh fast power banks, and compact Bluetooth speakers.',
      ctaBn: 'অডিও কালেকশন',
      ctaEn: 'Shop Audio',
      img: '/src/assets/images/prod_headphones_1798612673240.jpg',
      cat: 'audio' as FilterCategory,
      subCat: null,
    },
  ];

  return (
    <>
      {/* 1. Asymmetric Editorial Spotlight Bento */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <RevealOnScroll variant="up">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface text-balance">
                {lang === 'bn' ? 'বিশেষ কিউরেটেড কালেকশন' : 'Curated Spotlights'}
              </h2>
              <span className="heading-accent-bar" aria-hidden="true" />
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {lang === 'bn'
                ? 'সবচেয়ে বেশি চাহিদার ক্যাটাগরিগুলো এক নজরে খুঁজে নিন।'
                : 'Handpicked categories built for everyday speed, travel, and repair precision.'}
            </p>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Primary Tall Spotlight */}
          <RevealOnScroll variant="scale" className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onOpenCatalog('camera', '', 'action_camera')}
              className="group relative w-full h-80 sm:h-96 lg:h-full min-h-[380px] rounded-2xl overflow-hidden text-left cursor-pointer border border-light-outline-variant bg-light-primary block"
            >
              <img
                src="/src/assets/images/prod_action_cam_kit_1798689055750.jpg"
                alt={lang === 'bn' ? '৪কে অ্যাকশন ক্যামেরা কিট' : '4K Action Camera Kit'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15"
              />
              <div className="relative z-10 h-full p-6 md:p-8 flex flex-col justify-end gap-2.5 text-white">
                <span className="font-label text-label-md text-brand-orange tracking-wide">
                  {lang === 'bn' ? 'ট্রাভেল ও ভ্লগিং · ৪কে ওয়াটারপ্রুফ' : 'Travel & Vlogging · 4K Waterproof'}
                </span>
                <h3 className="font-headline text-headline-lg md:text-display-lg leading-tight max-w-lg text-balance">
                  {lang === 'bn' ? 'অ্যাকশন ক্যামেরা ও ক্রিয়েটর মাউন্ট কিট' : 'Action Cameras & Creator Kits'}
                </h3>
                <p className="font-body text-body-md text-white/85 max-w-md">
                  {lang === 'bn'
                    ? 'বাইক রাইডিং, কনটেন্ট ক্রিয়েশন ও ট্যুরের জন্য কমপ্লিট ওয়াটারপ্রুফ ক্যামেরা প্যাকেজ।'
                    : 'Capture every ride, hike, and vlog with stabilized 4K cameras and complete helmet mount kits.'}
                </p>
                <span className="mt-2 inline-flex items-center gap-2 font-label text-label-lg text-white group-hover:text-brand-orange transition-colors">
                  <span>{lang === 'bn' ? 'অ্যাকশন ক্যামেরা দেখুন' : 'Explore Action Cameras'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </button>
          </RevealOnScroll>

          {/* Right Stacked Spotlights */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            <RevealOnScroll variant="left" delay={80}>
              <button
                type="button"
                onClick={() => onOpenCatalog('mobile', '', 'mobile')}
                className="group relative w-full h-56 lg:h-[205px] rounded-2xl overflow-hidden text-left cursor-pointer border border-light-outline-variant bg-brand-navy block"
              >
                <img
                  src="/src/assets/images/prod_mobile_blue_1798689056375.jpg"
                  alt={lang === 'bn' ? 'স্মার্টফোন কালেকশন' : 'Smartphones Collection'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
                />
                <div className="relative z-10 h-full p-5 flex flex-col justify-end gap-1.5 text-white">
                  <span className="font-label text-label-sm text-brand-sky">
                    {lang === 'bn' ? '৪জি স্মার্টফোন · ফিচার ফোন' : '4G Smartphones · Feature Phones'}
                  </span>
                  <h3 className="font-headline text-title-lg md:text-headline-md leading-snug">
                    {lang === 'bn' ? 'বাজেট ও ফ্ল্যাগশিপ মোবাইল' : 'Everyday Smartphones'}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-white/95 group-hover:text-brand-orange transition-colors">
                    <span>{lang === 'bn' ? 'সব মোবাইল' : 'Shop Mobiles'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </RevealOnScroll>

            <RevealOnScroll variant="left" delay={140}>
              <button
                type="button"
                onClick={() => onOpenCatalog('iphone_parts', '', 'iphone_back')}
                className="group relative w-full h-56 lg:h-[205px] rounded-2xl overflow-hidden text-left cursor-pointer border border-light-outline-variant bg-light-primary block"
              >
                <img
                  src="/src/assets/images/prod_iphone_back_glass_1798689059000.jpg"
                  alt={lang === 'bn' ? 'আইফোন ব্যাক গ্লাস পার্টস' : 'iPhone Back Glass Parts'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15"
                />
                <div className="relative z-10 h-full p-5 flex flex-col justify-end gap-1.5 text-white">
                  <span className="font-label text-label-sm text-brand-orange">
                    {lang === 'bn' ? 'OEM কোয়ালিটি · X–16 Pro Max' : 'OEM Quality · X to 16 Pro Max'}
                  </span>
                  <h3 className="font-headline text-title-lg md:text-headline-md leading-snug">
                    {lang === 'bn' ? 'আইফোন ব্যাক গ্লাস ও পার্টস' : 'iPhone Back Glass & Parts'}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-white/95 group-hover:text-brand-orange transition-colors">
                    <span>{lang === 'bn' ? 'পার্টস দেখুন' : 'Shop Parts'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 2. Interactive Tabbed Collection Explorer */}
      <section className="bg-light-surface-container-low/70 border-y border-light-outline-variant/80 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
          <RevealOnScroll variant="up">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                  {lang === 'bn' ? 'ক্যাটাগরি অনুযায়ী এক্সপ্লোর করুন' : 'Explore by Collection'}
                </h2>
                <span className="heading-accent-bar" aria-hidden="true" />
              </div>

              <div
                role="tablist"
                aria-label={lang === 'bn' ? 'ক্যাটাগরি ট্যাব' : 'Collection tabs'}
                className="flex items-center gap-1.5 p-1 bg-light-surface-container rounded-xl overflow-x-auto no-scrollbar max-w-full"
              >
                {EXPLORER_TABS.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg font-label text-label-md transition-all cursor-pointer ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-lowest/70'
                      }`}
                    >
                      {lang === 'bn' ? tab.labelBn : tab.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          </RevealOnScroll>

          <div
            key={activeTab}
            className="animate-page-enter grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 md:gap-5 items-stretch"
          >
            {tabbedProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              const isCompared = compareIds.includes(product.id);
              return (
                <TiltGlowCard
                  key={product.id}
                  as="article"
                  maxTilt={4.5}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-3 md:p-4 flex flex-col justify-between gap-2.5 group hover:border-brand-navy"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="relative w-full aspect-square rounded-lg bg-light-surface-container-low overflow-hidden">
                      <button
                        type="button"
                        data-product-media
                        onClick={() => onOpenProduct(product)}
                        className="media-sheen relative w-full h-full block cursor-pointer"
                      >
                        <ZoomableImage
                          src={product.img}
                          alt={product.name}
                          zoomScale={1.3}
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
                            className={`w-8 h-8 rounded-full border backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              isWishlisted
                                ? 'bg-light-secondary text-white border-light-secondary'
                                : 'bg-light-surface-container-lowest/92 text-light-primary border-light-outline-variant hover:border-light-secondary hover:text-light-secondary'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
                          </button>
                        )}
                        {onToggleCompare && (
                          <button
                            type="button"
                            onClick={() => onToggleCompare(product)}
                            aria-label={lang === 'bn' ? 'তুলনায় যোগ করুন' : 'Compare product'}
                            className={`hidden sm:flex w-8 h-8 rounded-full border backdrop-blur-sm items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              isCompared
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
                            aria-label={lang === 'bn' ? 'দ্রুত দেখুন' : 'Quick view'}
                            className="hidden sm:flex w-8 h-8 rounded-full bg-light-surface-container-lowest/92 border border-light-outline-variant text-light-primary items-center justify-center shadow-sm lg:opacity-0 lg:group-hover:opacity-100 hover:bg-light-primary hover:text-white transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-[11px] md:text-label-sm text-light-on-surface-variant truncate">
                        {lang === 'bn' ? product.categoryLabelBn : product.categoryLabelEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left font-title text-label-lg md:text-title-md text-light-on-surface hover:text-light-primary cursor-pointer line-clamp-1"
                      >
                        {product.name}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-title text-title-md md:text-title-lg text-light-primary tabular-nums">
                        {formatCurrency(product.price, lang)}
                      </span>
                      {product.originalPrice && (
                        <span className="hidden sm:inline font-body text-label-md text-light-on-surface-variant line-through tabular-nums">
                          {formatCurrency(product.originalPrice, lang)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={(e) => {
                        const media = e.currentTarget
                          .closest('article')
                          ?.querySelector<HTMLElement>('[data-product-media]');
                        onAddToCart(product, media || e.currentTarget);
                      }}
                      className="btn-shimmer w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {product.inStock
                          ? lang === 'bn'
                            ? 'কার্টে যোগ'
                            : 'Add to Cart'
                          : lang === 'bn'
                            ? 'স্টক শেষ'
                            : 'Out of Stock'}
                      </span>
                    </button>
                  </div>
                </TiltGlowCard>
              );
            })}
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => onOpenCatalog(activeTab, '', null)}
              className="arrow-slide-group inline-flex items-center gap-2 px-6 py-2.5 rounded-md border border-brand-navy bg-light-surface-container-lowest text-light-primary hover:bg-light-primary hover:text-white font-label text-label-lg transition-colors cursor-pointer"
            >
              <span>
                {lang === 'bn'
                  ? `এই ক্যাটাগরির সব পণ্য দেখুন`
                  : `View All in This Collection`}
              </span>
              <ArrowRight className="arrow-slide-icon w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Shop by Budget Strip */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 md:py-14">
        <RevealOnScroll variant="up">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                {lang === 'bn' ? 'আপনার বাজেট অনুযায়ী খুঁজুন' : 'Shop by Budget'}
              </h2>
              <span className="heading-accent-bar" aria-hidden="true" />
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {lang === 'bn' ? 'যেকোনো বাজেটে সেরা অরিজিনাল গ্যাজেট' : 'Filtered instantly across the live catalog'}
            </span>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {budgetTiers.map((tier, idx) => (
            <RevealOnScroll key={tier.id} variant="up" delay={idx * 65} className="h-full">
              <button
                type="button"
                onClick={() => {
                  if (onOpenCatalogWithBudget) {
                    onOpenCatalogWithBudget(tier.maxPrice, tier.sort);
                  } else {
                    onOpenCatalog('all', '', null);
                  }
                }}
                className={`group w-full h-full rounded-2xl border p-4 flex items-center gap-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${tier.tone}`}
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-light-surface-container">
                  <img
                    src={tier.img}
                    alt={lang === 'bn' ? tier.titleBn : tier.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <span className={`font-headline text-title-lg leading-tight tabular-nums ${tier.dark ? 'text-white' : tier.accentText}`}>
                    {lang === 'bn' ? tier.titleBn : tier.titleEn}
                  </span>
                  <span className={`font-body text-label-sm line-clamp-1 ${tier.dark ? 'text-white/80' : 'text-light-on-surface-variant'}`}>
                    {lang === 'bn' ? tier.subBn : tier.subEn}
                  </span>
                  <span className={`mt-1 inline-flex items-center gap-1 font-label text-label-sm tabular-nums ${tier.dark ? 'text-brand-orange' : 'text-light-primary'}`}>
                    <span>
                      {lang === 'bn'
                        ? `${formatCount(tier.count, 'bn')}টি পণ্য`
                        : `${tier.count} items`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 4. Active Promo Codes & Exclusive Offers */}
      {coupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-6 pb-12 md:pb-14">
          <RevealOnScroll variant="scale">
            <div className="rounded-2xl border border-light-outline-variant bg-light-surface-container-low p-5 md:p-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Tag className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {lang === 'bn' ? 'চলমান প্রোমো কোড ও বিশেষ ছাড়' : 'Active Promo Codes'}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {lang === 'bn'
                        ? 'কোড কপি করে চেকআউটে ব্যবহার করুন এবং সাথে সাথে ছাড় পান।'
                        : 'Copy any code below and apply it at checkout for instant savings.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCatalog('all', '', null)}
                  className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
                >
                  {lang === 'bn' ? 'এখনই শপিং করুন' : 'Start shopping'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {coupons.slice(0, 3).map((coupon) => {
                  const isCopied = copiedCode === coupon.code;
                  return (
                    <div
                      key={coupon.code}
                      className="rounded-xl border border-dashed border-brand-navy/40 bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-mono text-title-md font-bold text-light-primary tracking-wide">
                          {coupon.code}
                        </span>
                        <span className="font-title text-label-md text-light-secondary">
                          {lang === 'bn'
                            ? coupon.labelBn || `${coupon.value} ছাড়`
                            : coupon.labelEn || `${coupon.value} off`}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                          {lang === 'bn'
                            ? `ন্যূনতম অর্ডার ${formatCurrency(coupon.minOrder, 'bn')}`
                            : `Min order ${formatCurrency(coupon.minOrder, 'en')}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(coupon.code)}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-md font-label text-label-sm transition-colors cursor-pointer ${
                          isCopied
                            ? 'bg-success text-white'
                            : 'bg-light-primary text-white hover:bg-light-primary-container'
                        }`}
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isCopied
                            ? lang === 'bn'
                              ? 'কপি হয়েছে'
                              : 'Copied'
                            : lang === 'bn'
                              ? 'কপি'
                              : 'Copy'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </RevealOnScroll>
        </section>
      )}

      {/* 5. Lifestyle / Setup Lookbook Bundles */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pb-12 md:pb-16">
        <RevealOnScroll variant="up">
          <div className="mb-6">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              {lang === 'bn' ? 'প্রয়োজন অনুযায়ী গ্যাজেট সেটআপ' : 'Built Around How You Use Tech'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {lookbooks.map((item, idx) => (
            <RevealOnScroll key={item.id} variant="up" delay={idx * 75} className="h-full">
              <button
                type="button"
                onClick={() => onOpenCatalog(item.cat, '', item.subCat)}
                className="group h-full w-full text-left rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col hover:border-brand-navy hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="w-full h-52 overflow-hidden bg-light-surface-container-low">
                  <img
                    src={item.img}
                    alt={lang === 'bn' ? item.titleBn : item.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-secondary">
                      {lang === 'bn' ? item.kickerBn : item.kickerEn}
                    </span>
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {lang === 'bn' ? item.titleBn : item.titleEn}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {lang === 'bn' ? item.descBn : item.descEn}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary group-hover:text-light-secondary transition-colors">
                    <span>{lang === 'bn' ? item.ctaBn : item.ctaEn}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </RevealOnScroll>
          ))}
        </div>
      </section>
    </>
  );
}
