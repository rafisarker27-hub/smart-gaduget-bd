import { FormEvent, useCallback, useEffect, useState } from 'react';
import { MessageSquare, Plus, Star, Tag, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { formatCount, formatCurrency } from '../data/products';
import { Coupon, CouponType, Lang, ReviewRecord } from '../types';

interface AdminReviewRow extends ReviewRecord {
  productName?: string;
}

interface AdminCouponsTabProps {
  lang: Lang;
  token: string;
  onStoreUpdated: () => Promise<void>;
  showToast: (msg: string) => void;
}

export function AdminCouponsTab({
  lang,
  token,
  onStoreUpdated,
  showToast,
}: AdminCouponsTabProps) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [code, setCode] = useState('');
  const [type, setType] = useState<CouponType>('percent');
  const [value, setValue] = useState('10');
  const [minOrder, setMinOrder] = useState('1000');
  const [maxDiscount, setMaxDiscount] = useState('500');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, rRes] = await Promise.all([
        fetch('/api/admin/coupons', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/reviews', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (cRes.ok) {
        const cData = (await cRes.json()) as { coupons?: Coupon[] };
        setCoupons(cData.coupons || []);
      }
      if (rRes.ok) {
        const rData = (await rRes.json()) as { reviews?: AdminReviewRow[] };
        setReviews(rData.reviews || []);
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!code.trim()) return;
    setCreating(true);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          minOrder: Number(minOrder) || 0,
          maxDiscount: type === 'percent' ? Number(maxDiscount) || undefined : undefined,
        }),
      });
      const data = (await res.json()) as Coupon & { error?: string };
      if (!res.ok) {
        showToast(data.error || 'Could not create coupon');
        return;
      }
      setCoupons((prev) => [data, ...prev]);
      setCode('');
      await onStoreUpdated();
      showToast(lang === 'bn' ? `কুপন ${data.code} তৈরি হয়েছে!` : `Coupon ${data.code} created!`);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    const res = await fetch(`/api/admin/coupons/${encodeURIComponent(coupon.code)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active: !coupon.active }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Coupon;
      setCoupons((prev) => prev.map((c) => (c.code === updated.code ? updated : c)));
      await onStoreUpdated();
    }
  };

  const handleDeleteCoupon = async (couponCode: string) => {
    const res = await fetch(`/api/admin/coupons/${encodeURIComponent(couponCode)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.code !== couponCode));
      await onStoreUpdated();
      showToast(lang === 'bn' ? `কুপন ${couponCode} মুছে ফেলা হয়েছে` : `Coupon ${couponCode} deleted`);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const res = await fetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      await onStoreUpdated();
      showToast(lang === 'bn' ? 'রিভিউ মুছে ফেলা হয়েছে' : 'Review deleted');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Create Coupon Form */}
      <form
        onSubmit={handleCreateCoupon}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-brand-orange" aria-hidden="true" />
          <h3 className="font-title text-title-lg text-light-on-surface">
            {lang === 'bn' ? 'নতুন প্রোমো কোড / কুপন তৈরি করুন' : 'Create New Promo Code'}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {lang === 'bn' ? 'কুপন কোড' : 'Code'}
            </span>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="SAVE20"
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md uppercase"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {lang === 'bn' ? 'ধরন' : 'Type'}
            </span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CouponType)}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
            >
              <option value="percent">{lang === 'bn' ? 'শতাংশ (%)' : 'Percent (%)'}</option>
              <option value="flat">{lang === 'bn' ? 'নির্দিষ্ট টাকা (৳)' : 'Flat (৳)'}</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {type === 'percent'
                ? lang === 'bn'
                  ? 'ছাড় (%)'
                  : 'Discount (%)'
                : lang === 'bn'
                  ? 'ছাড় (৳)'
                  : 'Discount (৳)'}
            </span>
            <input
              type="number"
              required
              min={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {lang === 'bn' ? 'ন্যূনতম অর্ডার (৳)' : 'Min Order (৳)'}
            </span>
            <input
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
            />
          </label>
          {type === 'percent' ? (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {lang === 'bn' ? 'সর্বোচ্চ ছাড় (৳)' : 'Max Cap (৳)'}
              </span>
              <input
                type="number"
                min={0}
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
              />
            </label>
          ) : (
            <button
              type="submit"
              disabled={creating}
              className="btn-shimmer inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer h-[42px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'যোগ করুন' : 'Create'}</span>
            </button>
          )}
        </div>
        {type === 'percent' && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="btn-shimmer inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'কুপন তৈরি করুন' : 'Create Coupon'}</span>
            </button>
          </div>
        )}
      </form>

      {/* Active Coupons List */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
        <h3 className="font-title text-title-lg text-light-on-surface">
          {lang === 'bn'
            ? `সব কুপন কোড (${formatCount(coupons.length, 'bn')})`
            : `All Coupons (${coupons.length})`}
        </h3>
        {loading ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}
          </p>
        ) : coupons.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'bn' ? 'কোনো কুপন নেই।' : 'No coupons created yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {coupons.map((c) => (
              <div
                key={c.code}
                className={`p-4 rounded-xl border flex flex-col gap-2 ${
                  c.active
                    ? 'border-light-primary/30 bg-light-surface-container-low/50'
                    : 'border-light-outline-variant bg-light-surface opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-title-md font-bold text-light-primary">
                    {c.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-label text-[11px] ${
                      c.active
                        ? 'bg-success/15 text-success'
                        : 'bg-light-outline-variant/60 text-light-on-surface-variant'
                    }`}
                  >
                    {c.active ? (lang === 'bn' ? 'সক্রিয়' : 'Active') : lang === 'bn' ? 'বন্ধ' : 'Off'}
                  </span>
                </div>
                <p className="font-body text-label-md text-light-on-surface">
                  {c.type === 'percent'
                    ? `${c.value}% off${c.maxDiscount ? ` (max ${formatCurrency(c.maxDiscount, lang)})` : ''}`
                    : `${formatCurrency(c.value, lang)} flat off`}
                  {' · '}
                  {lang === 'bn'
                    ? `ন্যূনতম ${formatCurrency(c.minOrder, 'bn')}`
                    : `Min ${formatCurrency(c.minOrder, 'en')}`}
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-light-outline-variant/60">
                  <span className="font-label text-[11px] text-light-on-surface-variant tabular-nums">
                    {lang === 'bn'
                      ? `ব্যবহৃত: ${formatCount(c.usageCount, 'bn')} বার`
                      : `Used: ${c.usageCount}x`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleToggleCoupon(c)}
                      title={c.active ? 'Disable' : 'Enable'}
                      className="p-1.5 rounded-md hover:bg-light-surface-container text-light-primary cursor-pointer"
                    >
                      {c.active ? (
                        <ToggleRight className="w-5 h-5 text-success" aria-hidden="true" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCoupon(c.code)}
                      aria-label={`Delete ${c.code}`}
                      className="p-1.5 rounded-md hover:bg-light-error-container text-light-error cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Reviews Moderation */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-sky" aria-hidden="true" />
          <h3 className="font-title text-title-lg text-light-on-surface">
            {lang === 'bn'
              ? `কাস্টমার রিভিউ (${formatCount(reviews.length, 'bn')})`
              : `Customer Reviews (${reviews.length})`}
          </h3>
        </div>
        {reviews.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'bn' ? 'এখনো কোনো কাস্টমার রিভিউ জমা হয়নি।' : 'No customer reviews submitted yet.'}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto pr-1">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low/40 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-title text-label-lg text-light-on-surface">
                      {rev.authorName}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-brand-orange">
                      <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span className="font-label text-label-sm tabular-nums">{rev.rating}</span>
                    </span>
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      · {rev.productName}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                    {rev.comment}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteReview(rev.id)}
                  aria-label="Delete review"
                  className="p-1.5 rounded-md hover:bg-light-error-container text-light-error cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
