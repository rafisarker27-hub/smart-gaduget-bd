import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Eye, Heart, RotateCcw, Search, ShoppingCart } from 'lucide-react';
import { CATEGORY_TILES, formatCount, formatCurrency } from '../data/products';
import { FilterCategory, Lang, Product, SortOption, SubCategory } from '../types';
import { TiltGlowCard } from './TiltGlowCard';
import { ZoomableImage } from './ZoomableImage';
import { getBrandSummaries, matchesBrand } from '../utils/brands';

interface CatalogPageProps {
  lang: Lang;
  products: Product[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: FilterCategory;
  onCategoryChange: (cat: FilterCategory) => void;
  selectedSubCategory: SubCategory | null;
  onSubCategoryChange: (sub: SubCategory | null) => void;
  selectedBrand?: string;
  onBrandChange?: (brandId: string) => void;
  maxPrice: number;
  onMaxPriceChange: (price: number) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onOpenProduct: (product: Product) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product, sourceEl?: HTMLElement | null) => void;
  wishlistIds?: number[];
  compareIds?: number[];
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
}

export function CatalogPage({
  lang,
  products,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedSubCategory,
  onSubCategoryChange,
  selectedBrand = 'all',
  onBrandChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortChange,
  onResetFilters,
  onOpenProduct,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  compareIds = [],
  onToggleWishlist,
  onToggleCompare,
}: CatalogPageProps) {
  const [visibleCount, setVisibleCount] = useState(24);

  const sliderMin = useMemo(() => {
    const lowest = products.reduce((m, p) => Math.min(m, p.price), 290);
    return Math.floor(lowest / 50) * 50;
  }, [products]);

  const sliderMax = useMemo(() => {
    const highest = products.reduce((m, p) => Math.max(m, p.price), 25000);
    return Math.ceil(highest / 1000) * 1000;
  }, [products]);

  const brandSummaries = useMemo(() => getBrandSummaries(products), [products]);

  useEffect(() => {
    setVisibleCount(24);
  }, [searchQuery, selectedCategory, selectedSubCategory, selectedBrand, maxPrice, sortBy]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.detailTitle.toLowerCase().includes(q) ||
        p.catalogDescBn.toLowerCase().includes(q) ||
        p.catalogDescEn.toLowerCase().includes(q) ||
        p.categoryLabelBn.toLowerCase().includes(q) ||
        p.categoryLabelEn.toLowerCase().includes(q);
      const matchCat = selectedCategory === 'all' || p.cat === selectedCategory;
      const matchSub = !selectedSubCategory || p.subCat === selectedSubCategory;
      const matchBrand = matchesBrand(p, selectedBrand);
      const matchPrice = p.price <= maxPrice;
      return matchQ && matchCat && matchSub && matchBrand && matchPrice;
    });

    if (sortBy === 'low') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'high') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, searchQuery, selectedCategory, selectedSubCategory, selectedBrand, maxPrice, sortBy]);

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );

  const countByCat = useMemo(() => {
    const map: Record<FilterCategory, number> = {
      all: products.length,
      mobile: 0,
      camera: 0,
      iphone_parts: 0,
      watch: 0,
      audio: 0,
      power: 0,
      computing: 0,
      lifestyle: 0,
    };
    for (const p of products) {
      map[p.cat] = (map[p.cat] || 0) + 1;
    }
    return map;
  }, [products]);

  const categories: Array<{ value: FilterCategory; labelBn: string; labelEn: string }> = [
    {
      value: 'all',
      labelBn: `সকল পণ্য (${formatCount(countByCat.all, 'bn')})`,
      labelEn: `All Products (${countByCat.all})`,
    },
    {
      value: 'mobile',
      labelBn: `মোবাইল ও ফোন (${formatCount(countByCat.mobile, 'bn')})`,
      labelEn: `Mobiles & Phones (${countByCat.mobile})`,
    },
    {
      value: 'camera',
      labelBn: `অ্যাকশন ক্যামেরা (${formatCount(countByCat.camera, 'bn')})`,
      labelEn: `Action Cameras (${countByCat.camera})`,
    },
    {
      value: 'iphone_parts',
      labelBn: `আইফোন ব্যাক পার্ট ও কেস (${formatCount(countByCat.iphone_parts, 'bn')})`,
      labelEn: `iPhone Parts & Cases (${countByCat.iphone_parts})`,
    },
    {
      value: 'audio',
      labelBn: `ইয়ারফোন ও অডিও (${formatCount(countByCat.audio, 'bn')})`,
      labelEn: `Earphones & Audio (${countByCat.audio})`,
    },
    {
      value: 'watch',
      labelBn: `স্মার্টওয়াচ (${formatCount(countByCat.watch, 'bn')})`,
      labelEn: `Smartwatches (${countByCat.watch})`,
    },
    {
      value: 'power',
      labelBn: `পাওয়ার ও চার্জার (${formatCount(countByCat.power, 'bn')})`,
      labelEn: `Power & Chargers (${countByCat.power})`,
    },
    {
      value: 'computing',
      labelBn: `কিবোর্ড ও হাব (${formatCount(countByCat.computing, 'bn')})`,
      labelEn: `Keyboards & Hubs (${countByCat.computing})`,
    },
    {
      value: 'lifestyle',
      labelBn: `মাইক, কেবল ও গ্যাজেট (${formatCount(countByCat.lifestyle, 'bn')})`,
      labelEn: `Mics, Cables & Tech (${countByCat.lifestyle})`,
    },
  ];

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start pb-24 md:pb-12">
      {/* Mobile Search Bar */}
      <div className="md:hidden">
        <div className="flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-4 pr-1.5 py-1.5 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-brand-sky">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search gadgets"
            placeholder={
              lang === 'bn'
                ? 'পণ্য খুঁজুন (Oraimo, Soundcore, JBL)...'
                : 'Search gadgets (Oraimo, Soundcore, JBL)...'
            }
            className="w-full border-0 bg-transparent p-0 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary shrink-0">
            <Search className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Filter Sidebar */}
      <aside className="animate-slide-right lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-col gap-6 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            {lang === 'bn' ? 'ফিল্টার' : 'Filters'}
          </h2>
          <button
            type="button"
            onClick={onResetFilters}
            className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
          >
            {lang === 'bn' ? 'রিসেট করুন' : 'Reset'}
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-col gap-2.5">
          <h3 className="font-title text-title-md text-light-on-surface">
            {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
          </h3>
          {categories.map((cat) => (
            <label key={cat.value} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="catalog-cat"
                value={cat.value}
                checked={selectedCategory === cat.value && !selectedSubCategory}
                onChange={() => {
                  onSubCategoryChange(null);
                  onCategoryChange(cat.value);
                }}
                className="w-4 h-4 accent-brand-navy cursor-pointer"
              />
              <span className="font-body text-body-md text-light-on-surface">
                {lang === 'bn' ? cat.labelBn : cat.labelEn}
              </span>
            </label>
          ))}
        </div>

        {/* Subcategory quick filters */}
        <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-4">
          <h3 className="font-title text-title-md text-light-on-surface">
            {lang === 'bn' ? 'ধরন অনুযায়ী' : 'Product Type'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TILES.map((tile) => {
              const active = selectedSubCategory === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (active) {
                      onSubCategoryChange(null);
                      onCategoryChange('all');
                    } else {
                      onCategoryChange(tile.filterCat);
                      onSubCategoryChange(tile.id);
                    }
                  }}
                  className={`px-3 py-1 rounded-md text-label-md font-label transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-brand-navy'
                  }`}
                >
                  {lang === 'bn' ? tile.nameBn : tile.nameEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand Filter */}
        {onBrandChange && brandSummaries.length > 0 && (
          <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-4">
            <h3 className="font-title text-title-md text-light-on-surface">
              {lang === 'bn' ? 'ব্র্যান্ড' : 'Brand'}
            </h3>
            <select
              value={selectedBrand}
              onChange={(e) => onBrandChange(e.target.value)}
              aria-label={lang === 'bn' ? 'ব্র্যান্ড নির্বাচন করুন' : 'Select Brand'}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface py-2 px-3 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky cursor-pointer"
            >
              <option value="all">
                {lang === 'bn' ? 'সকল ব্র্যান্ড' : 'All Brands'}
              </option>
              {brandSummaries.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.label} ({formatCount(brand.count, lang)})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Max Price Filter */}
        <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title text-title-md text-light-on-surface">
              {lang === 'bn' ? 'সর্বোচ্চ বাজেট' : 'Max Price'}
            </h3>
            <span className="font-label text-label-lg text-light-primary tabular-nums">
              {formatCurrency(maxPrice, lang)}
            </span>
          </div>
          <input
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={250}
            value={Math.min(Math.max(maxPrice, sliderMin), sliderMax)}
            onChange={(e) => onMaxPriceChange(Number(e.target.value))}
            aria-label="Maximum Price"
            className="w-full accent-brand-navy cursor-pointer"
          />
          <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant tabular-nums">
            <span>{formatCurrency(sliderMin, lang)}</span>
            <span>{formatCurrency(sliderMax, lang)}</span>
          </div>
        </div>
      </aside>

      {/* Product Grid Area */}
      <section className="lg:col-span-9 flex flex-col gap-6">
        <div className="animate-slide-down flex flex-wrap items-center justify-between gap-4 bg-light-surface-container-low border border-light-outline-variant rounded-lg px-4 py-3">
          <p className="font-body text-body-md text-light-on-surface">
            <span className="font-title text-title-md text-light-primary tabular-nums mr-1">
              {formatCount(filteredProducts.length, lang)}
            </span>
            <span>
              {lang === 'bn'
                ? `টি পণ্য পাওয়া গেছে (${formatCurrency(sliderMin, 'bn')} – ${formatCurrency(sliderMax, 'bn')})`
                : `products found (${formatCurrency(sliderMin, 'en')} – ${formatCurrency(sliderMax, 'en')})`}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-select"
              className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap"
            >
              {lang === 'bn' ? 'সাজান:' : 'Sort:'}
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-body-md text-light-on-surface py-1.5 px-3 focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky cursor-pointer"
            >
              <option value="featured">{lang === 'bn' ? 'জনপ্রিয়তা' : 'Featured'}</option>
              <option value="low">{lang === 'bn' ? 'কম দাম থেকে বেশি' : 'Price: Low to High'}</option>
              <option value="high">{lang === 'bn' ? 'বেশি দাম থেকে কম' : 'Price: High to Low'}</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 flex flex-col items-center text-center gap-4">
            <p className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি' : 'No matching gadgets found'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {lang === 'bn'
                ? `অনুগ্রহ করে ফিল্টার পরিবর্তন করুন অথবা রিসেট করে সকল ${formatCount(products.length, 'bn')}টি পণ্য দেখুন।`
                : 'Try adjusting your search query, category, or maximum budget.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {displayedProducts.map((product, idx) => (
              <div
                key={product.id}
                style={{ animationDelay: `${Math.min(idx, 11) * 45}ms` }}
                className="animate-reveal-scale h-full"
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
                        alt={product.name}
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
                              : 'bg-light-surface-container-lowest/92 text-light-primary border-light-outline-variant hover:border-brand-navy'
                          }`}
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      {onQuickView && (
                        <button
                          type="button"
                          onClick={() => onQuickView(product)}
                          className="w-8 h-8 rounded-full bg-light-surface-container-lowest/92 backdrop-blur-sm border border-light-outline-variant text-light-primary shadow-sm flex items-center justify-center opacity-95 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100 hover:bg-light-primary hover:text-light-on-primary transition-all cursor-pointer"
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
                      className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {lang === 'bn' ? product.catalogDescBn : product.catalogDescEn}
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
                    disabled={!product.inStock}
                    onClick={(e) => {
                      const media = e.currentTarget
                        .closest('article')
                        ?.querySelector<HTMLElement>('[data-product-media]');
                      onAddToCart(product, media || e.currentTarget);
                    }}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                      product.inStock
                        ? 'btn-shimmer bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                        : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {product.inStock
                        ? lang === 'bn'
                          ? 'কার্টে যোগ করুন'
                          : 'Add to Cart'
                        : lang === 'bn'
                          ? 'স্টক শেষ'
                          : 'Out of Stock'}
                    </span>
                  </button>
                </div>
                </TiltGlowCard>
              </div>
              ))}
            </div>

            {filteredProducts.length > visibleCount && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="btn-shimmer px-6 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  {lang === 'bn'
                    ? `আরও পণ্য দেখুন (${formatCount(filteredProducts.length - visibleCount, 'bn')}টি বাকি)`
                    : `Load More (${filteredProducts.length - visibleCount} left)`}
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredProducts.length)}
                  className="px-5 py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-lg text-light-primary transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'সবগুলো একসাথে দেখুন' : 'Show All'}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
