import {
  AlertTriangle,
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCount, formatCurrency } from '../data/products';
import { AdminOverview, Lang, OrderStatus } from '../types';

interface AdminAnalyticsTabProps {
  lang: Lang;
  overview: AdminOverview;
}

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#f97316',
  confirmed: '#0ea5e9',
  shipped: '#0a2463',
  delivered: '#15803d',
  cancelled: '#bf0715',
};

const STATUS_LABELS: Record<OrderStatus, { bn: string; en: string }> = {
  pending: { bn: 'পেন্ডিং', en: 'Pending' },
  confirmed: { bn: 'কনফার্মড', en: 'Confirmed' },
  shipped: { bn: 'শিপড', en: 'Shipped' },
  delivered: { bn: 'ডেলিভারড', en: 'Delivered' },
  cancelled: { bn: 'বাতিল', en: 'Cancelled' },
};

export function AdminAnalyticsTab({ lang, overview }: AdminAnalyticsTabProps) {
  const dailyData = overview.dailyRevenue || [];
  const topCats = (overview.topCategories || []).map((c) => ({
    ...c,
    displayName: lang === 'bn' ? c.nameBn : c.nameEn,
  }));

  const statusData = (Object.entries(overview.statusCounts || {}) as Array<[OrderStatus, number]>)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      status,
      name: lang === 'bn' ? STATUS_LABELS[status].bn : STATUS_LABELS[status].en,
      value: count,
      color: STATUS_COLORS[status],
    }));

  const outOfStock = overview.outOfStockProducts || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {lang === 'bn' ? 'মোট সক্রিয় বিক্রি' : 'Total Active Revenue'}
          </span>
          <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
            {formatCurrency(overview.totalRevenue, lang)}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}
          </span>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
            {formatCount(overview.totalOrders, lang)}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {lang === 'bn' ? 'সক্রিয় কুপন' : 'Promo Coupons'}
          </span>
          <p className="font-headline text-headline-md text-brand-orange tabular-nums mt-1">
            {formatCount(overview.totalCoupons ?? 0, lang)}
          </p>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            {lang === 'bn' ? 'কাস্টমার রিভিউ' : 'Customer Reviews'}
          </span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-1">
            {formatCount(overview.totalReviews ?? 0, lang)}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Revenue Area Chart */}
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-orange" aria-hidden="true" />
            <h3 className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'গত ৭ দিনের বিক্রির চিত্র' : 'Last 7 Days Revenue'}
            </h3>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sgbdRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} width={58} />
                <Tooltip
                  formatter={(value) => [`৳ ${Number(value).toLocaleString('en-US')}`, lang === 'bn' ? 'বিক্রি' : 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0a2463"
                  strokeWidth={2.5}
                  fill="url(#sgbdRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Breakdown Donut */}
        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h3 className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'অর্ডার স্ট্যাটাস বিভাজন' : 'Orders by Status'}
            </h3>
          </div>
          {statusData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-light-on-surface-variant font-body text-body-md text-center px-4">
              {lang === 'bn'
                ? 'এখনো কোনো অর্ডার নেই। নতুন অর্ডার আসলে এখানে চার্ট দেখা যাবে।'
                : 'No orders yet. Once orders arrive, the status breakdown will appear here.'}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {statusData.map((entry) => (
                  <span
                    key={entry.status}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container-low font-label text-label-sm"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>
                      {entry.name}: {formatCount(entry.value, lang)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Distribution + Out of Stock Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-sky" aria-hidden="true" />
            <h3 className="font-title text-title-lg text-light-on-surface">
              {lang === 'bn' ? 'শীর্ষ ক্যাটাগরি (পণ্য সংখ্যা ও বিক্রি)' : 'Top Categories (Products & Sales)'}
            </h3>
          </div>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCats} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="displayName"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} width={40} />
                <Tooltip />
                <Bar
                  dataKey="productCount"
                  name={lang === 'bn' ? 'পণ্য সংখ্যা' : 'Products'}
                  fill="#0a2463"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="orderQty"
                  name={lang === 'bn' ? 'বিক্রিত সংখ্যা' : 'Sold Qty'}
                  fill="#f97316"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" aria-hidden="true" />
              <h3 className="font-title text-title-lg text-light-on-surface">
                {lang === 'bn' ? 'স্টক আউট অ্যালার্ট' : 'Stock Alerts'}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary/15 text-light-secondary font-label text-label-sm tabular-nums">
              {formatCount(overview.outOfStockCount, lang)}
            </span>
          </div>

          {outOfStock.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded-lg bg-success/10 text-success p-4 font-title text-label-lg text-center">
              {lang === 'bn'
                ? 'সকল পণ্যই বর্তমানে স্টকে রয়েছে!'
                : 'All products are currently in stock!'}
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
              {outOfStock.map((p) => (
                <div
                  key={p.id}
                  className="p-2.5 rounded-lg border border-light-error/30 bg-light-error-container/30 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-title text-label-md text-light-on-surface truncate">
                      {p.name}
                    </p>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      {p.sku} · {lang === 'bn' ? p.categoryLabelBn : p.categoryLabelEn}
                    </p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-light-error text-white font-label text-[10px]">
                    {lang === 'bn' ? 'স্টক শেষ' : 'OUT'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
