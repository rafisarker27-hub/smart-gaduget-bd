import { useMemo } from 'react';
import { Award, ChevronRight } from 'lucide-react';
import { formatCount } from '../data/products';
import { Lang, Product } from '../types';
import { getBrandSummaries } from '../utils/brands';
import { RevealOnScroll } from './RevealOnScroll';

interface HomeBrandsSectionProps {
  lang: Lang;
  products: Product[];
  onSelectBrand: (brandId: string) => void;
}

export function HomeBrandsSection({
  lang,
  products,
  onSelectBrand,
}: HomeBrandsSectionProps) {
  const brands = useMemo(() => getBrandSummaries(products), [products]);

  if (brands.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-6 pb-14">
      <RevealOnScroll variant="up">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-brand-orange uppercase tracking-wider mb-1">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'অফিসিয়াল ব্র্যান্ড জোন' : 'Official Brand Zone'}</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {lang === 'bn' ? 'জনপ্রিয় ব্র্যান্ড অনুযায়ী কেনাকাটা' : 'Shop by Trusted Brands'}
            </h2>
            <span className="heading-accent-bar" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => onSelectBrand('all')}
            className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer"
          >
            <span>{lang === 'bn' ? 'সব ব্র্যান্ড দেখুন' : 'View all'}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </RevealOnScroll>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {brands.map((brand, idx) => (
          <RevealOnScroll key={brand.id} variant="scale" delay={Math.min(idx, 8) * 40}>
            <button
              type="button"
              onClick={() => onSelectBrand(brand.id)}
              className="w-full h-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col items-center justify-between text-center gap-2 hover:border-brand-navy hover:bg-light-surface-container-low transition-colors cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-full bg-light-primary/8 border border-light-outline-variant flex items-center justify-center font-headline text-title-md text-light-primary group-hover:bg-light-primary group-hover:text-light-on-primary transition-colors">
                {brand.label.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-label-lg text-light-on-surface leading-tight">
                  {brand.label}
                </span>
                <span className="font-body text-[11px] text-light-on-surface-variant line-clamp-1">
                  {lang === 'bn' ? brand.taglineBn : brand.taglineEn}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-primary font-label text-[11px] tabular-nums">
                {lang === 'bn'
                  ? `${formatCount(brand.count, 'bn')}টি পণ্য`
                  : `${brand.count} items`}
              </span>
            </button>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
