import { useEffect, useState } from 'react';
import { Download, Eye, EyeOff, Gift, Printer, X } from 'lucide-react';
import { formatCurrency } from '../data/products';
import { Lang, OrderRecord, StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface InvoiceModalProps {
  order: OrderRecord | null;
  settings: StoreSettings;
  lang: Lang;
  onClose: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function InvoiceModal({ order, settings, lang, onClose }: InvoiceModalProps) {
  const [hidePrices, setHidePrices] = useState(false);

  useEffect(() => {
    setHidePrices(Boolean(order?.hidePriceOnInvoice));
  }, [order?.orderId, order?.hidePriceOnInvoice]);

  useEffect(() => {
    if (!order) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [order, onClose]);

  if (!order) return null;

  const formattedDate = new Date(order.createdAt).toLocaleString(
    lang === 'bn' ? 'bn-BD' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  const handleDownloadInvoice = () => {
    const rowsHtml = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;">
              <strong>${escapeHtml(item.name)}</strong>
              ${item.colorEn || item.variantLabelEn ? `<br/><span style="color:#64748b;font-size:12px;">${escapeHtml([item.colorEn, item.variantLabelEn].filter(Boolean).join(' · '))}</span>` : ''}
            </td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.qty}</td>
            ${hidePrices ? '' : `<td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">৳ ${item.price.toLocaleString('en-US')}</td>
            <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">৳ ${(item.price * item.qty).toLocaleString('en-US')}</td>`}
          </tr>`
      )
      .join('');

    const giftBlock = order.isGift
      ? `<div style="background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:12px;margin-bottom:16px;font-size:14px;">
          <strong style="color:#c2410c;">Gift Order${order.giftRecipient ? ` for ${escapeHtml(order.giftRecipient)}` : ''}</strong>
          ${order.giftMessage ? `<p style="margin:6px 0 0;color:#431407;">"${escapeHtml(order.giftMessage)}"</p>` : ''}
        </div>`
      : '';

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Invoice ${escapeHtml(order.orderId)} — Smart Gadget BD</title>
</head>
<body style="font-family:Arial,sans-serif;max-width:720px;margin:24px auto;padding:24px;border:1px solid #cbd5e1;border-radius:12px;color:#0b1c30;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0a2463;padding-bottom:14px;margin-bottom:18px;">
    <div>
      <h1 style="margin:0;color:#0a2463;font-size:24px;">Smart Gadget BD</h1>
      <p style="margin:4px 0 0;font-size:13px;color:#475569;">${escapeHtml(settings.addressEn)}</p>
      <p style="margin:2px 0 0;font-size:13px;color:#475569;">Hotline: ${escapeHtml(settings.hotline)}</p>
    </div>
    <div style="text-align:right;">
      <p style="margin:0;font-size:12px;color:#64748b;">${hidePrices ? 'GIFT RECEIPT' : 'INVOICE'}</p>
      <p style="margin:2px 0 0;font-size:16px;font-weight:bold;color:#0a2463;">${escapeHtml(order.orderId)}</p>
      <p style="margin:2px 0 0;font-size:12px;color:#64748b;">${escapeHtml(formattedDate)}</p>
    </div>
  </div>
  ${giftBlock}
  <div style="margin-bottom:18px;font-size:14px;line-height:1.5;">
    <strong>Bill To:</strong><br/>
    ${escapeHtml(order.customerName)}<br/>
    ${escapeHtml(order.phone)}<br/>
    ${escapeHtml(order.address)}${order.district ? `, ${escapeHtml(order.district)}` : ''}<br/>
    Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : `${escapeHtml((order.mfsProvider || 'bKash/Nagad').toUpperCase())}${order.trxId ? ` (TrxID: ${escapeHtml(order.trxId)})` : ''}`} | Status: ${escapeHtml(order.status.toUpperCase())}
  </div>
  <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:18px;">
    <thead>
      <tr style="background:#eff4ff;">
        <th style="padding:8px;text-align:left;">Product</th>
        <th style="padding:8px;text-align:center;">Qty</th>
        ${hidePrices ? '' : `<th style="padding:8px;text-align:right;">Unit Price</th><th style="padding:8px;text-align:right;">Amount</th>`}
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  ${
    hidePrices
      ? ''
      : `<div style="margin-left:auto;max-width:260px;font-size:14px;line-height:1.8;">
          <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>৳ ${order.subtotal.toLocaleString('en-US')}</span></div>
          ${order.discount ? `<div style="display:flex;justify-content:space-between;color:#15803d;"><span>Discount (${escapeHtml(order.couponCode || '')})</span><span>-৳ ${order.discount.toLocaleString('en-US')}</span></div>` : ''}
          ${order.giftWrapFee ? `<div style="display:flex;justify-content:space-between;"><span>Gift Wrap</span><span>৳ ${order.giftWrapFee.toLocaleString('en-US')}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between;"><span>Delivery Fee</span><span>${order.deliveryFee === 0 ? 'FREE' : `৳ ${order.deliveryFee.toLocaleString('en-US')}`}</span></div>
          <div style="display:flex;justify-content:space-between;font-weight:bold;font-size:16px;border-top:2px solid #0a2463;padding-top:6px;margin-top:4px;color:#0a2463;"><span>Total</span><span>৳ ${order.total.toLocaleString('en-US')}</span></div>
        </div>`
  }
  <p style="margin-top:28px;font-size:12px;color:#64748b;text-align:center;">Thank you for shopping with Smart Gadget BD!</p>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice-${order.orderId.replace(/[^a-zA-Z0-9-]/g, '')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'bn' ? 'অর্ডার ইনভয়েস' : 'Order Invoice'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="no-print animate-backdrop-fade absolute inset-0 bg-light-primary/55 backdrop-blur-xs"
      />

      <div className="animate-drawer-in relative z-10 w-full max-w-2xl max-h-[92vh] bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Actions Bar */}
        <div className="no-print px-5 py-3.5 border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {lang === 'bn' ? 'অর্ডার ইনভয়েস / রসিদ' : 'Order Invoice / Receipt'}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHidePrices((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-sm text-light-on-surface cursor-pointer"
            >
              {hidePrices ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {hidePrices
                  ? lang === 'bn'
                    ? 'দাম দেখান'
                    : 'Show Prices'
                  : lang === 'bn'
                    ? 'দাম লুকান'
                    : 'Hide Prices'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy font-label text-label-sm text-light-primary cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ডাউনলোড' : 'Download'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-shimmer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-sm cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'প্রিন্ট / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Content */}
        <div id="printable-invoice" className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6 bg-white text-light-on-surface">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-light-primary pb-4">
            <div className="flex flex-col gap-1.5">
              <BrandLogo compact />
              <p className="font-body text-label-sm text-light-on-surface-variant">
                {lang === 'bn' ? settings.addressBn : settings.addressEn}
              </p>
              <p className="font-mono text-label-sm text-light-on-surface-variant">
                {lang === 'bn' ? 'হটলাইন:' : 'Hotline:'} {settings.hotline}
              </p>
            </div>
            <div className="sm:text-right flex flex-col gap-0.5">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                {hidePrices
                  ? lang === 'bn'
                    ? 'গিফট রসিদ'
                    : 'Gift Receipt'
                  : lang === 'bn'
                    ? 'ইনভয়েস নং'
                    : 'Invoice'}
              </span>
              <span className="font-mono text-title-lg font-bold text-light-primary">
                {order.orderId}
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {formattedDate}
              </span>
            </div>
          </div>

          {order.isGift && (
            <div className="rounded-xl border border-orange-300 bg-orange-50 p-4 flex items-start gap-3 text-slate-900">
              <Gift className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-title text-label-lg text-orange-800">
                  {lang === 'bn'
                    ? `গিফট অর্ডার${order.giftRecipient ? ` — ${order.giftRecipient} এর জন্য` : ''}`
                    : `Gift Order${order.giftRecipient ? ` for ${order.giftRecipient}` : ''}`}
                </p>
                {order.giftMessage && (
                  <p className="font-body text-body-md text-slate-700 mt-1 italic">
                    “{order.giftMessage}”
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-light-surface-container-low/60 rounded-xl p-4 text-body-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                {lang === 'bn' ? 'গ্রাহকের তথ্য' : 'Billed To'}
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                {order.customerName}
              </span>
              <span className="font-mono text-label-md">{order.phone}</span>
              <span className="text-label-md text-light-on-surface-variant">
                {order.address}
                {order.district ? `, ${order.district}` : ''}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 sm:text-right">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                {lang === 'bn' ? 'পেমেন্ট ও স্ট্যাটাস' : 'Payment & Status'}
              </span>
              <span className="font-title text-label-lg text-light-on-surface">
                {order.paymentMethod === 'cod'
                  ? lang === 'bn'
                    ? 'ক্যাশ অন ডেলিভারি'
                    : 'Cash on Delivery'
                  : `${(order.mfsProvider || 'bKash/Nagad').toUpperCase()}${order.trxId ? ` · ${order.trxId}` : ''}`}
              </span>
              <span className="font-label text-label-md uppercase text-light-primary">
                {order.status}
                {order.paymentStatus && order.paymentStatus !== 'cod'
                  ? ` · ${order.paymentStatus.replace('_', ' ')}`
                  : ''}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-body-md">
              <thead>
                <tr className="bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                  <th className="p-2.5 text-left rounded-l-md">
                    {lang === 'bn' ? 'পণ্যের বিবরণ' : 'Item'}
                  </th>
                  <th className="p-2.5 text-center rounded-r-md sm:rounded-none">{lang === 'bn' ? 'পরিমাণ' : 'Qty'}</th>
                  {!hidePrices && (
                    <>
                      <th className="p-2.5 text-right">{lang === 'bn' ? 'দর' : 'Unit'}</th>
                      <th className="p-2.5 text-right rounded-r-md">{lang === 'bn' ? 'মোট' : 'Amount'}</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/60">
                {(order.items || []).map((item, idx) => (
                  <tr key={`${item.id}-${idx}`}>
                    <td className="p-2.5">
                      <span className="font-title text-label-lg text-light-on-surface block">
                        {item.name}
                      </span>
                      {(item.colorBn || item.colorEn || item.variantLabelBn || item.variantLabelEn) && (
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          {[
                            lang === 'bn' ? item.colorBn : item.colorEn,
                            lang === 'bn' ? item.variantLabelBn : item.variantLabelEn,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      )}
                    </td>
                    <td className="p-2.5 text-center tabular-nums">{item.qty}</td>
                    {!hidePrices && (
                      <>
                        <td className="p-2.5 text-right tabular-nums whitespace-nowrap">
                          {formatCurrency(item.price, lang)}
                        </td>
                        <td className="p-2.5 text-right font-title tabular-nums whitespace-nowrap">
                          {formatCurrency(item.price * item.qty, lang)}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!hidePrices && (
            <div className="sm:ml-auto w-full sm:w-72 flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <div className="flex justify-between text-body-md">
                <span className="text-light-on-surface-variant">
                  {lang === 'bn' ? 'সাবটোটাল' : 'Subtotal'}
                </span>
                <span className="tabular-nums font-title">{formatCurrency(order.subtotal, lang)}</span>
              </div>
              {order.discount && order.discount > 0 ? (
                <div className="flex justify-between text-body-md text-success">
                  <span>
                    {lang === 'bn' ? 'কুপন ছাড়' : 'Discount'}{' '}
                    {order.couponCode ? `(${order.couponCode})` : ''}
                  </span>
                  <span className="tabular-nums font-title">-{formatCurrency(order.discount, lang)}</span>
                </div>
              ) : null}
              {order.giftWrapFee && order.giftWrapFee > 0 ? (
                <div className="flex justify-between text-body-md">
                  <span className="text-light-on-surface-variant">
                    {lang === 'bn' ? 'গিফট র‍্যাপিং' : 'Gift Wrap'}
                  </span>
                  <span className="tabular-nums font-title">{formatCurrency(order.giftWrapFee, lang)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-body-md">
                <span className="text-light-on-surface-variant">
                  {lang === 'bn' ? 'ডেলিভারি চার্জ' : 'Delivery Fee'}
                </span>
                <span className="tabular-nums font-title">
                  {order.deliveryFee === 0
                    ? lang === 'bn'
                      ? 'ফ্রি'
                      : 'FREE'
                    : formatCurrency(order.deliveryFee, lang)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-light-primary text-title-lg font-headline text-light-primary">
                <span>{lang === 'bn' ? 'সর্বমোট' : 'Total Payable'}</span>
                <span className="tabular-nums">{formatCurrency(order.total, lang)}</span>
              </div>
            </div>
          )}

          <p className="text-center font-body text-label-sm text-light-on-surface-variant pt-4 border-t border-dashed border-light-outline-variant">
            {lang === 'bn'
              ? 'Smart Gadget BD থেকে কেনাকাটা করার জন্য আন্তরিক ধন্যবাদ!'
              : 'Thank you for shopping with Smart Gadget BD!'}
          </p>
        </div>
      </div>
    </div>
  );
}
