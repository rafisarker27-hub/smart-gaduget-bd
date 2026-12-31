import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Loader2,
  ShoppingCart,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, Product } from '../types';
import { SafeImage } from './SafeImage';

interface ImageSearchModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

interface ImageSearchResult {
  detectedItem: string;
  keywords: string[];
  categoryHint: string;
  products: Product[];
}

function compressImageToJpeg(file: File): Promise<{ base64: string; dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 800;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({ base64, dataUrl, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function ImageSearchModal({
  open,
  lang,
  onClose,
  onOpenProduct,
  onAddToCart,
}: ImageSearchModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ImageSearchResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setError(
        lang === 'bn'
          ? 'শুধু JPG, PNG অথবা WebP ছবি আপলোড করুন।'
          : 'Please select a JPG, PNG, or WebP photo.'
      );
      return;
    }

    setError('');
    setResult(null);
    setLoading(true);
    try {
      const compressed = await compressImageToJpeg(file);
      setPreviewUrl(compressed.dataUrl);

      const res = await fetch('/api/image-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed.base64,
          mimeType: compressed.mimeType,
        }),
      });
      const data = (await res.json()) as ImageSearchResult & { error?: string };
      if (!res.ok) {
        setError(
          data.error ||
            (lang === 'bn'
              ? 'ছবি বিশ্লেষণ করা যায়নি। আবার চেষ্টা করুন।'
              : 'Could not analyze image. Please try again.')
        );
        return;
      }
      setResult(data);
    } catch {
      setError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগে সমস্যা হয়েছে।'
          : 'Could not reach the visual search service.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setResult(null);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'ছবি দিয়ে পণ্য খুঁজুন' : 'Search by Photo'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-in w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl flex flex-col">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-light-outline-variant bg-light-surface-container-lowest">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface leading-tight">
                {lang === 'bn' ? 'ছবি দিয়ে পণ্য খুঁজুন (AI)' : 'Photo to Product Search'}
              </h2>
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {lang === 'bn'
                  ? 'যেকোনো গ্যাজেটের ছবি আপলোড করুন, সাথে সাথে মিল থাকা পণ্য দেখাবে'
                  : 'Upload or snap any gadget photo to find matching items in stock'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
            className="w-8 h-8 rounded-full hover:bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface-variant cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          {!previewUrl ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group rounded-xl border-2 border-dashed border-light-outline-variant hover:border-light-primary bg-light-surface-container-low/60 px-6 py-10 flex flex-col items-center text-center gap-3 transition-colors cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl bg-light-primary/10 text-light-primary group-hover:bg-light-primary group-hover:text-light-on-primary transition-colors flex items-center justify-center">
                <Upload className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-light-on-surface">
                  {lang === 'bn'
                    ? 'ছবি নির্বাচন করুন অথবা ক্যামেরা থেকে তুলুন'
                    : 'Choose a gadget photo or snap from camera'}
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {lang === 'bn'
                    ? 'JPG, PNG বা WebP · স্বয়ংক্রিয়ভাবে অপ্টিমাইজ করা হবে'
                    : 'JPG, PNG, or WebP · automatically compressed for fast search'}
                </span>
              </div>
            </button>
          ) : (
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-low/50 p-4 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={previewUrl}
                alt="Uploaded gadget preview"
                className="w-28 h-28 rounded-lg object-cover border border-light-outline-variant bg-light-surface-container-lowest shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-2 text-center sm:text-left">
                {loading ? (
                  <div className="inline-flex items-center justify-center sm:justify-start gap-2 text-light-primary font-label text-label-lg">
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>
                      {lang === 'bn'
                        ? 'AI ছবি বিশ্লেষণ করছে...'
                        : 'Analyzing photo with AI...'}
                    </span>
                  </div>
                ) : result ? (
                  <>
                    <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-light-primary font-title text-title-md">
                      <Sparkles className="w-4 h-4 text-brand-orange" aria-hidden="true" />
                      <span>
                        {lang === 'bn'
                          ? `শনাক্ত করা হয়েছে: ${result.detectedItem}`
                          : `Detected: ${result.detectedItem}`}
                      </span>
                    </div>
                    {result.keywords.length > 0 && (
                      <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                        {result.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-[11px] text-light-on-surface-variant"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                ) : null}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
                  >
                    {lang === 'bn' ? 'অন্য ছবি দিন' : 'Try Another Photo'}
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleReset}
                    className="px-3.5 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:border-brand-navy cursor-pointer disabled:opacity-60"
                  >
                    {lang === 'bn' ? 'রিসেট' : 'Reset'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-light-error-container/60 text-light-error px-4 py-2.5 font-body text-body-md"
            >
              {error}
            </p>
          )}

          {result && result.products.length > 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="font-title text-title-md text-light-on-surface">
                {lang === 'bn'
                  ? `সবচেয়ে মিল থাকা ${result.products.length}টি পণ্য`
                  : `Top ${result.products.length} Matching Products`}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {result.products.map((prod) => (
                  <div
                    key={prod.id}
                    className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3 flex items-center gap-3 hover:border-brand-navy transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenProduct(prod);
                        onClose();
                      }}
                      className="w-16 h-16 rounded-lg overflow-hidden bg-light-surface-container-low shrink-0 cursor-pointer"
                    >
                      <SafeImage
                        src={prod.img}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onOpenProduct(prod);
                          onClose();
                        }}
                        className="text-left font-title text-label-lg text-light-on-surface hover:text-light-primary truncate cursor-pointer"
                      >
                        {prod.name}
                      </button>
                      <span className="font-title text-label-lg text-light-primary tabular-nums">
                        {formatCurrency(prod.price, lang)}
                      </span>
                      <button
                        type="button"
                        disabled={!prod.inStock}
                        onClick={() => onAddToCart(prod)}
                        className="self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-primary text-light-on-primary font-label text-[11px] hover:bg-light-primary-container cursor-pointer disabled:opacity-50"
                      >
                        <ShoppingCart className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {prod.inStock
                            ? lang === 'bn'
                              ? 'কার্টে যোগ'
                              : 'Add to Cart'
                            : lang === 'bn'
                              ? 'স্টক শেষ'
                              : 'Out of Stock'}
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
