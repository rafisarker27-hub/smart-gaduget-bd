import { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, CalendarClock, Trash2 } from 'lucide-react';
import { formatCurrency } from '../data/products';
import {
  Lang,
  PreOrderRecord,
  PreOrderStatus,
  TradeInRecord,
  TradeInStatus,
} from '../types';

interface AdminTradeInPreOrderPanelsProps {
  lang: Lang;
  token: string;
  showToast: (msg: string) => void;
  onUpdated: () => Promise<void>;
}

export function AdminTradeInPreOrderPanels({
  lang,
  token,
  showToast,
  onUpdated,
}: AdminTradeInPreOrderPanelsProps) {
  const [tradeIns, setTradeIns] = useState<TradeInRecord[]>([]);
  const [preOrders, setPreOrders] = useState<PreOrderRecord[]>([]);

  const loadData = useCallback(async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [tRes, pRes] = await Promise.all([
        fetch('/api/admin/trade-ins', { headers }),
        fetch('/api/admin/preorders', { headers }),
      ]);
      if (tRes.ok) {
        const d = (await tRes.json()) as { tradeIns?: TradeInRecord[] };
        setTradeIns(Array.isArray(d.tradeIns) ? d.tradeIns : []);
      }
      if (pRes.ok) {
        const d = (await pRes.json()) as { preOrders?: PreOrderRecord[] };
        setPreOrders(Array.isArray(d.preOrders) ? d.preOrders : []);
      }
    } catch {
      // ignore
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleTradeInStatus = async (id: string, status: TradeInStatus) => {
    const res = await fetch(`/api/admin/trade-ins/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setTradeIns((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      showToast(lang === 'bn' ? 'ট্রেড-ইন স্ট্যাটাস আপডেট হয়েছে।' : 'Trade-in status updated.');
      await onUpdated();
    }
  };

  const handleDeleteTradeIn = async (id: string) => {
    const res = await fetch(`/api/admin/trade-ins/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setTradeIns((prev) => prev.filter((t) => t.id !== id));
      await onUpdated();
    }
  };

  const handlePreOrderStatus = async (id: string, status: PreOrderStatus) => {
    const res = await fetch(`/api/admin/preorders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setPreOrders((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      showToast(lang === 'bn' ? 'প্রি-অর্ডার স্ট্যাটাস আপডেট হয়েছে।' : 'Pre-order status updated.');
      await onUpdated();
    }
  };

  const handleDeletePreOrder = async (id: string) => {
    const res = await fetch(`/api/admin/preorders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setPreOrders((prev) => prev.filter((p) => p.id !== id));
      await onUpdated();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Trade-In Requests */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-brand-orange" aria-hidden="true" />
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'bn'
              ? `ট্রেড-ইন রিকোয়েস্ট (${tradeIns.length})`
              : `Trade-In Requests (${tradeIns.length})`}
          </h3>
        </div>
        {tradeIns.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-lg">
            {lang === 'bn' ? 'কোনো ট্রেড-ইন রিকোয়েস্ট নেই।' : 'No trade-in requests yet.'}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto">
            {tradeIns.map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 p-3.5 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-label-sm font-bold text-light-primary">{t.id}</p>
                    <p className="font-title text-label-lg text-light-on-surface truncate">
                      {t.deviceName} ({t.storage}, {t.condition})
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {t.customerName} · {t.phone}
                    </p>
                    <p className="font-label text-label-sm text-success tabular-nums">
                      {formatCurrency(t.estimatedMin, lang)} – {formatCurrency(t.estimatedMax, lang)}
                    </p>
                    {t.targetProduct && (
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        {lang === 'bn' ? 'টার্গেট:' : 'Upgrade:'} {t.targetProduct}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={t.status}
                      onChange={(e) =>
                        void handleTradeInStatus(t.id, e.target.value as TradeInStatus)
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-label text-[11px] cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="contacted">Contacted</option>
                      <option value="approved">Approved</option>
                      <option value="completed">Completed</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDeleteTradeIn(t.id)}
                      aria-label="Delete trade-in"
                      className="p-1.5 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pre-Order Bookings */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-brand-sky" aria-hidden="true" />
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'bn'
              ? `প্রি-অর্ডার বুকিং (${preOrders.length})`
              : `Pre-Order Bookings (${preOrders.length})`}
          </h3>
        </div>
        {preOrders.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-lg">
            {lang === 'bn' ? 'কোনো প্রি-অর্ডার বুকিং নেই।' : 'No pre-orders yet.'}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto">
            {preOrders.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 p-3.5 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-label-sm font-bold text-light-primary">{p.id}</p>
                    <p className="font-title text-label-lg text-light-on-surface truncate">
                      {p.launchName} × {p.qty}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {p.customerName} · {p.phone}
                      {p.preferredColor ? ` · ${p.preferredColor}` : ''}
                    </p>
                    <p className="font-label text-label-sm text-light-primary tabular-nums">
                      {formatCurrency(p.estimatedPrice * p.qty, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        void handlePreOrderStatus(p.id, e.target.value as PreOrderStatus)
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-label text-[11px] cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="notified">Notified</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDeletePreOrder(p.id)}
                      aria-label="Delete pre-order"
                      className="p-1.5 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
