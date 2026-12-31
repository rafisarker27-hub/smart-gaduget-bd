import { useEffect } from 'react';
import { ArrowLeftRight, ShoppingCart, X } from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import { Lang, Product } from '../types';
import { SafeImage } from './SafeImage';

interface CompareBarAndModalProps {
  lang: Lang;
  products: Product[];
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (productId: number) => void;
  onClearAll: () => void;
  onAddToCart: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function CompareBarAndModal({
  lang,
  products,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClearAll,
  onAddToCart,
  onOpenProduct,
}: CompareBarAndModalProps) {
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen, onCloseModal]);

  if (products.length === 0) return null;

  const allSpecLabels = Array.from(
    new Set(products.flatMap((p) => p.specs.map((s) => s.labelEn)))
  );

  const lowestPrice = Math.min(...products.map((p) => p.price));

  return (
    <>
      {/* Floating Compare Tray */}
      {!modalOpen && (
        <div className="no-print animate-slide-up fixed bottom-18 md:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-xl bg-light-primary text-light-on-primary rounded-2xl shadow-2xl border border-white/15 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex -space-x-2 shrink-0">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-light-primary bg-white"
                >
                  <SafeImage src={p.img} alt={p.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div className="min-w-0">
              <span className="block font-title text-label-md truncate">
                {lang === 'bn'
                  ? `${formatCount(products.length, 'bn')}টি পণ্য তুলনার জন্য নির্বাচিত`
                  : `${products.length}/3 selected to compare`}
              </span>
              <button
                type="button"
                onClick={onClearAll}
                className="font-label text-[11px] text-white/75 hover:text-white underline cursor-pointer"
              >
                {lang === 'bn' ? 'রিসেট করুন' : 'Clear all'}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={products.length < 2}
            onClick={onOpenModal}
            className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-label text-label-md transition-colors ${
              products.length >= 2
                ? 'bg-brand-orange text-white hover:opacity-95 cursor-pointer'
                : 'bg-white/20 text-white/60 cursor-not-allowed'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'তুলনা করুন' : 'Compare'}</span>
          </button>
        </div>
      )}

      {/* Comparison Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'bn' ? 'পণ্য তুলনা' : 'Compare Products'}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6"
        >
          <div
            onClick={onCloseModal}
            aria-hidden="true"
            className="animate-backdrop-fade absolute inset-0 bg-light-primary/55 backdrop-blur-xs"
          />

          <div className="animate-drawer-in relative z-10 w-full max-w-5xl max-h-[90vh] bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center">
                  <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-headline text-title-lg text-light-on-surface">
                    {lang === 'bn' ? 'পণ্যের পাশাপাশি তুলনা' : 'Side-by-Side Comparison'}
                  </h2>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    {lang === 'bn'
                      ? 'দাম, ক্যাটাগরি ও স্পেসিফিকেশন দেখে সেরাটি বেছে নিন'
                      : 'Compare price, stock, and specifications to pick the best option'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                className="w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-brand-navy inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 md:p-6">
              <table className="w-full min-w-[600px] border-collapse">
                <thead>
                  <tr>
                    <th className="w-36 text-left p-3 align-top font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'বৈশিষ্ট্য' : 'Feature'}
                    </th>
                    {products.map((p) => (
                      <th key={p.id} className="p-3 align-top text-left border-l border-light-outline-variant/60">
                        <div className="relative flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => onRemove(p.id)}
                            aria-label="Remove from compare"
                            className="absolute top-0 right-0 w-7 h-7 rounded-full bg-light-surface-container-low hover:bg-light-error-container hover:text-light-error inline-flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onCloseModal();
                              onOpenProduct(p);
                            }}
                            className="w-28 h-28 rounded-xl overflow-hidden bg-light-surface-container-low border border-light-outline-variant/60 cursor-pointer"
                          >
                            <SafeImage src={p.img} alt={p.name} className="w-full h-full object-cover" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onCloseModal();
                              onOpenProduct(p);
                            }}
                            className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary cursor-pointer pr-6"
                          >
                            {p.name}
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/60 text-body-md">
                  <tr className="bg-light-surface-container-low/40">
                    <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'মূল্য' : 'Price'}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border-l border-light-outline-variant/60">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-headline text-title-lg tabular-nums ${
                              p.price === lowestPrice ? 'text-success' : 'text-light-primary'
                            }`}
                          >
                            {formatCurrency(p.price, lang)}
                          </span>
                          {p.price === lowestPrice && products.length > 1 && (
                            <span className="px-2 py-0.5 rounded-full bg-success/15 text-success font-label text-[11px]">
                              {lang === 'bn' ? 'সেরা দাম' : 'Best Value'}
                            </span>
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border-l border-light-outline-variant/60 font-title text-label-md">
                        {lang === 'bn' ? p.categoryLabelBn : p.categoryLabelEn}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'স্টক স্ট্যাটাস' : 'Stock'}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border-l border-light-outline-variant/60">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            p.inStock
                              ? 'bg-success/15 text-success'
                              : 'bg-light-error-container text-light-error'
                          }`}
                        >
                          {p.inStock
                            ? lang === 'bn'
                              ? 'স্টকে আছে'
                              : 'In Stock'
                            : lang === 'bn'
                              ? 'স্টক শেষ'
                              : 'Out of Stock'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'সংক্ষিপ্ত বিবরণ' : 'Highlights'}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border-l border-light-outline-variant/60 text-light-on-surface-variant">
                        {lang === 'bn' ? p.shortDescBn : p.shortDescEn}
                      </td>
                    ))}
                  </tr>
                  {allSpecLabels.map((specKey) => {
                    const firstSpec = products
                      .flatMap((p) => p.specs)
                      .find((s) => s.labelEn === specKey);
                    return (
                      <tr key={specKey}>
                        <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                          {lang === 'bn' ? firstSpec?.labelBn || specKey : specKey}
                        </td>
                        {products.map((p) => {
                          const found = p.specs.find((s) => s.labelEn === specKey);
                          return (
                            <td key={p.id} className="p-3 border-l border-light-outline-variant/60 font-title text-label-md">
                              {found ? (lang === 'bn' ? found.valueBn : found.valueEn) : '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  <tr className="bg-light-surface-container-low/40">
                    <td className="p-3 font-label text-label-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'অ্যাকশন' : 'Action'}
                    </td>
                    {products.map((p) => (
                      <td key={p.id} className="p-3 border-l border-light-outline-variant/60">
                        <button
                          type="button"
                          disabled={!p.inStock}
                          onClick={() => onAddToCart(p)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md font-label text-label-md ${
                            p.inStock
                              ? 'btn-shimmer bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                              : 'bg-light-surface-container text-light-on-surface-variant cursor-not-allowed'
                          }`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'কার্টে যোগ' : 'Add to Cart'}</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
