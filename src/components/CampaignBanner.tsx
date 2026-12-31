import { useEffect, useState } from 'react';
import { ArrowRight, Copy, Flame, Sparkles } from 'lucide-react';
import { CampaignPreset, Lang, StoreSettings } from '../types';

interface CampaignBannerProps {
  lang: Lang;
  settings: StoreSettings;
  onShopCampaign: () => void;
  onCopyCoupon?: (code: string) => void;
}

const PRESET_META: Record<
  Exclude<CampaignPreset, 'none'>,
  {
    bgClass: string;
    defaultTitleBn: string;
    defaultTitleEn: string;
    defaultCoupon: string;
  }
> = {
  eid: {
    bgClass: 'bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-900 text-white',
    defaultTitleBn: 'ঈদ মেগা সেল চলছে! সব গ্যাজেটে বিশেষ ছাড় ও ফ্রি ডেলিভারি অফার',
    defaultTitleEn: 'Eid Mega Sale is LIVE! Special discounts across all gadgets',
    defaultCoupon: 'EID10',
  },
  boishakh: {
    bgClass: 'bg-gradient-to-r from-rose-700 via-orange-600 to-amber-600 text-white',
    defaultTitleBn: 'শুভ নববর্ষ! পহেলা বৈশাখ স্পেশাল গ্যাজেট অফার',
    defaultTitleEn: 'Pohela Boishakh Special — Festive Deals on Smart Tech',
    defaultCoupon: 'NEW100',
  },
  mega11: {
    bgClass: 'bg-gradient-to-r from-slate-900 via-indigo-900 to-orange-700 text-white',
    defaultTitleBn: '১১.১১ মেগা টেক ফেস্ট — সীমিত সময়ের ফ্ল্যাশ ডিসকাউন্ট!',
    defaultTitleEn: '11.11 Mega Tech Fest — Limited-Time Flash Discounts!',
    defaultCoupon: 'SMART15',
  },
};

export function CampaignBanner({
  lang,
  settings,
  onShopCampaign,
  onCopyCoupon,
}: CampaignBannerProps) {
  const preset = settings.activeCampaign || 'none';
  const [countdownText, setCountdownText] = useState('');

  useEffect(() => {
    if (preset === 'none' || !settings.campaignEndsAt) {
      setCountdownText('');
      return;
    }
    const targetMs = new Date(settings.campaignEndsAt).getTime();
    if (!Number.isFinite(targetMs)) {
      setCountdownText('');
      return;
    }
    const update = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownText('');
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      setCountdownText(`${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`);
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, [preset, settings.campaignEndsAt]);

  if (preset === 'none') return null;

  const meta = PRESET_META[preset];
  const title =
    lang === 'bn'
      ? settings.campaignTitleBn || meta.defaultTitleBn
      : settings.campaignTitleEn || meta.defaultTitleEn;
  const code = settings.campaignCouponCode || meta.defaultCoupon;

  const handleCopy = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    if (onCopyCoupon) onCopyCoupon(code);
  };

  return (
    <div className={`${meta.bgClass} border-b border-white/15`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-center md:justify-between gap-2.5 text-center md:text-left">
        <div className="inline-flex items-center gap-2 font-label text-label-md">
          {preset === 'mega11' ? (
            <Flame className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          )}
          <span>{title}</span>
          {countdownText && (
            <span className="px-2 py-0.5 rounded-full bg-black/30 font-mono text-[11px] tabular-nums">
              {countdownText}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {code && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 border border-white/25 font-mono text-[11px] cursor-pointer"
            >
              <span>{code}</span>
              <Copy className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onShopCampaign}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-white text-slate-900 font-label text-[12px] hover:bg-white/90 cursor-pointer"
          >
            <span>{lang === 'bn' ? 'অফার দেখুন' : 'Shop Now'}</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
