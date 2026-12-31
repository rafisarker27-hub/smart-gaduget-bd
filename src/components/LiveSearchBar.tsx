import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Clock, Search, X } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, Product } from '../types';

interface LiveSearchBarProps {
  lang: Lang;
  products: Product[];
  value: string;
  onChange: (q: string) => void;
  onSubmit: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  placeholder: string;
  className?: string;
  onOpenImageSearch?: () => void;
}

const RECENT_KEY = 'sgbd_recent_searches';

function readRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function LiveSearchBar({
  lang,
  products,
  value,
  onChange,
  onSubmit,
  onSelectProduct,
  placeholder,
  className = '',
  onOpenImageSearch,
}: LiveSearchBarProps) {
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRecent(readRecentSearches());
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const saveRecent = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recent.filter((r) => r.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.detailTitle.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabelEn.toLowerCase().includes(q) ||
          p.categoryLabelBn.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, value]);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveRecent(value);
    setOpen(false);
    onSubmit(value);
  };

  const handleClearRecent = () => {
    setRecent([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
  };

  const showDropdown = open && (suggestions.length > 0 || (value.trim().length > 0) || recent.length > 0);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={handleFormSubmit}
        className="flex items-center w-full rounded-full border border-light-outline-variant bg-light-surface pl-4 pr-1.5 py-1.5 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-brand-sky transition-shadow"
      >
        <input
          type="search"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          aria-label="Search gadgets"
          placeholder={placeholder}
          className="w-full border-0 bg-transparent p-0 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={lang === 'bn' ? 'মুছুন' : 'Clear search'}
            className="w-7 h-7 mr-1 rounded-full hover:bg-light-surface-container inline-flex items-center justify-center text-light-on-surface-variant cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
        {onOpenImageSearch && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onOpenImageSearch();
            }}
            aria-label={lang === 'bn' ? 'ছবি দিয়ে পণ্য খুঁজুন' : 'Search by photo'}
            title={lang === 'bn' ? 'ছবি দিয়ে খুঁজুন (AI)' : 'AI Photo Search'}
            className="w-8 h-8 mr-1 rounded-full hover:bg-light-surface-container inline-flex items-center justify-center text-light-primary hover:text-light-secondary cursor-pointer transition-colors shrink-0"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden animate-slide-down">
          {value.trim().length > 0 ? (
            suggestions.length > 0 ? (
              <div className="flex flex-col divide-y divide-light-outline-variant/40">
                {suggestions.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      saveRecent(value);
                      setOpen(false);
                      onSelectProduct(prod);
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-light-surface-container-low text-left transition-colors cursor-pointer"
                  >
                    <img
                      src={prod.img}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-cover bg-light-surface-container-low shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-label-lg text-light-on-surface truncate">
                        {prod.name}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                        {lang === 'bn' ? prod.categoryLabelBn : prod.categoryLabelEn}
                        {' · '}
                        {prod.inStock
                          ? lang === 'bn'
                            ? 'স্টকে আছে'
                            : 'In Stock'
                          : lang === 'bn'
                            ? 'স্টক শেষ'
                            : 'Out of Stock'}
                      </p>
                    </div>
                    <span className="font-title text-label-lg text-light-primary tabular-nums shrink-0">
                      {formatCurrency(prod.price, lang)}
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    saveRecent(value);
                    setOpen(false);
                    onSubmit(value);
                  }}
                  className="w-full px-4 py-2.5 text-center font-label text-label-md text-light-primary bg-light-surface-container-low/60 hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  {lang === 'bn'
                    ? `"${value}" এর সব ফলাফল দেখুন`
                    : `View all results for "${value}"`}
                </button>
              </div>
            ) : (
              <div className="px-4 py-5 text-center font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn'
                  ? `"${value}" দিয়ে কোনো পণ্য পাওয়া যায়নি।`
                  : `No products matched "${value}".`}
              </div>
            )
          ) : (
            <div className="p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'সাম্প্রতিক সার্চ' : 'Recent Searches'}</span>
                </span>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="font-label text-[11px] text-light-on-surface-variant hover:text-light-error cursor-pointer"
                >
                  {lang === 'bn' ? 'মুছে ফেলুন' : 'Clear'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      onChange(term);
                      setOpen(false);
                      onSubmit(term);
                    }}
                    className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-brand-navy font-label text-label-sm text-light-on-surface cursor-pointer transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
