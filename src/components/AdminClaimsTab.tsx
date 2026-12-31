import { useCallback, useEffect, useState } from 'react';
import { Bell, Download, Mail, RotateCcw, Trash2 } from 'lucide-react';
import {
  ClaimRecord,
  ClaimStatus,
  Lang,
  NewsletterSubscriber,
  RestockAlert,
} from '../types';
import { downloadCsv } from '../utils/csvExport';
import { AdminTradeInPreOrderPanels } from './AdminTradeInPreOrderPanels';

interface AdminClaimsTabProps {
  lang: Lang;
  token: string;
  showToast: (msg: string) => void;
  onUpdated: () => Promise<void>;
}

export function AdminClaimsTab({
  lang,
  token,
  showToast,
  onUpdated,
}: AdminClaimsTabProps) {
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [alerts, setAlerts] = useState<RestockAlert[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [cRes, aRes, nRes] = await Promise.all([
        fetch('/api/admin/claims', { headers }),
        fetch('/api/admin/restock-alerts', { headers }),
        fetch('/api/admin/newsletter', { headers }),
      ]);
      if (cRes.ok) {
        const d = (await cRes.json()) as { claims?: ClaimRecord[] };
        setClaims(Array.isArray(d.claims) ? d.claims : []);
      }
      if (aRes.ok) {
        const d = (await aRes.json()) as { alerts?: RestockAlert[] };
        setAlerts(Array.isArray(d.alerts) ? d.alerts : []);
      }
      if (nRes.ok) {
        const d = (await nRes.json()) as { subscribers?: NewsletterSubscriber[] };
        setSubscribers(Array.isArray(d.subscribers) ? d.subscribers : []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdateClaimStatus = async (claimId: string, status: ClaimStatus) => {
    const res = await fetch(`/api/admin/claims/${encodeURIComponent(claimId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(lang === 'bn' ? 'ক্লেইম স্ট্যাটাস আপডেট হয়েছে।' : 'Claim status updated.');
      await loadData();
      await onUpdated();
    }
  };

  const handleDeleteClaim = async (claimId: string) => {
    const res = await fetch(`/api/admin/claims/${encodeURIComponent(claimId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setClaims((prev) => prev.filter((c) => c.id !== claimId));
      await onUpdated();
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    const res = await fetch(`/api/admin/restock-alerts/${encodeURIComponent(alertId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
      await onUpdated();
    }
  };

  const handleDeleteSub = async (subId: string) => {
    const res = await fetch(`/api/admin/newsletter/${encodeURIComponent(subId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setSubscribers((prev) => prev.filter((s) => s.id !== subId));
      await onUpdated();
    }
  };

  const exportSubscribersCsv = () => {
    downloadCsv(
      'smart-gadget-bd-newsletter',
      ['ID', 'Email', 'Subscribed At'],
      subscribers.map((s) => [s.id, s.email, s.createdAt])
    );
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-light-on-surface-variant font-body text-body-md">
        {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading claims & alerts...'}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Return & Warranty Claims */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-brand-orange" aria-hidden="true" />
          <h3 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'bn'
              ? `রিটার্ন ও ওয়ারেন্টি ক্লেইম (${claims.length})`
              : `Return & Warranty Claims (${claims.length})`}
          </h3>
        </div>
        {claims.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-lg">
            {lang === 'bn' ? 'এখনো কোনো ক্লেইম নেই।' : 'No claims submitted yet.'}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-label-md font-bold text-light-primary">
                      {claim.id}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {claim.orderId}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-brand-orange/10 text-light-secondary font-label text-[11px] uppercase">
                      {claim.type}
                    </span>
                  </div>
                  <p className="font-title text-label-lg text-light-on-surface">
                    {claim.customerName} · {claim.phone}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {claim.reason}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={claim.status}
                    onChange={(e) =>
                      void handleUpdateClaimStatus(claim.id, e.target.value as ClaimStatus)
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-label text-label-sm cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void handleDeleteClaim(claim.id)}
                    aria-label="Delete claim"
                    className="p-2 rounded-md border border-light-outline-variant text-light-error hover:bg-light-error-container cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Back-in-Stock Alerts */}
        <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-brand-sky" aria-hidden="true" />
            <h3 className="font-headline text-title-lg text-light-on-surface">
              {lang === 'bn'
                ? `রিস্টক রিকোয়েস্ট (${alerts.length})`
                : `Back-in-Stock Alerts (${alerts.length})`}
            </h3>
          </div>
          {alerts.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-lg">
              {lang === 'bn' ? 'কোনো রিস্টক রিকোয়েস্ট নেই।' : 'No restock alerts yet.'}
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-light-outline-variant px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="font-title text-label-md text-light-on-surface truncate">
                      {a.productName}
                    </p>
                    <p className="font-mono text-label-sm text-light-on-surface-variant truncate">
                      {a.contact}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteAlert(a.id)}
                    aria-label="Delete alert"
                    className="p-1.5 text-light-error hover:opacity-75 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Newsletter Subscribers */}
        <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {lang === 'bn'
                  ? `নিউজলেটার (${subscribers.length})`
                  : `Newsletter (${subscribers.length})`}
              </h3>
            </div>
            {subscribers.length > 0 && (
              <button
                type="button"
                onClick={exportSubscribersCsv}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-md border border-light-outline-variant font-label text-label-sm text-light-primary hover:border-brand-navy cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>CSV</span>
              </button>
            )}
          </div>
          {subscribers.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-lg">
              {lang === 'bn' ? 'কোনো সাবস্ক্রাইবার নেই।' : 'No subscribers yet.'}
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {subscribers.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-light-outline-variant px-3 py-2"
                >
                  <span className="font-mono text-label-sm text-light-on-surface truncate">
                    {s.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSub(s.id)}
                    aria-label="Delete subscriber"
                    className="p-1.5 text-light-error hover:opacity-75 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <AdminTradeInPreOrderPanels
        lang={lang}
        token={token}
        showToast={showToast}
        onUpdated={onUpdated}
      />
    </div>
  );
}
