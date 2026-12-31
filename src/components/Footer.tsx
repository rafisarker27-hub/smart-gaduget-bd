import { FormEvent, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  LogOut,
  Mail,
  PackageSearch,
  RotateCcw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { Lang, PageRoute, StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  lang: Lang;
  activePage: PageRoute;
  settings: StoreSettings;
  isAdminLoggedIn: boolean;
  onNavigateHome: () => void;
  onOpenTrack?: () => void;
  onOpenClaims?: () => void;
  onOpenTradeIn?: () => void;
  onOpenWarranty?: () => void;
  onOpenAdmin: () => void;
  onAdminLogout: () => void;
}

export function Footer({
  lang,
  activePage,
  settings,
  isAdminLoggedIn,
  onNavigateHome,
  onOpenTrack,
  onOpenClaims,
  onOpenTradeIn,
  onOpenWarranty,
  onOpenAdmin,
  onAdminLogout,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  if (activePage === 'cart') {
    return null;
  }

  const handleSubscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('loading');
    setSubMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { error?: string; alreadySubscribed?: boolean };
      if (!res.ok) {
        setSubState('error');
        setSubMsg(data.error || (lang === 'bn' ? 'সাবস্ক্রাইব করা যায়নি।' : 'Could not subscribe.'));
        return;
      }
      setSubState('done');
      setEmail('');
      setSubMsg(
        data.alreadySubscribed
          ? lang === 'bn'
            ? 'আপনি আগে থেকেই যুক্ত আছেন!'
            : 'You are already subscribed!'
          : lang === 'bn'
            ? 'ধন্যবাদ! নতুন অফার ও ডিল সবার আগে পাবেন।'
            : 'Subscribed! You will receive new deals first.'
      );
    } catch {
      setSubState('error');
      setSubMsg(lang === 'bn' ? 'সার্ভারে সমস্যা হয়েছে।' : 'Server connection failed.');
    }
  };

  return (
    <footer className="no-print bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto pb-20 md:pb-0">
      {/* Newsletter / Deal Alerts Strip */}
      <div className="border-b border-light-outline-variant/60 bg-light-surface-container-low/60">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-light-primary text-white flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-title-lg text-light-on-surface">
                {lang === 'bn' ? 'নতুন ডিল ও অফার অ্যালার্ট পান' : 'Get Exclusive Deal Alerts'}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn'
                  ? 'ফ্ল্যাশ সেল, নতুন গ্যাজেট ও প্রোমো কোডের খবর সরাসরি ইমেইলে।'
                  : 'Receive flash sales, new gadget launches, and promo codes by email.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto md:min-w-[380px]">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === 'bn' ? 'আপনার ইমেইল ঠিকানা...' : 'Enter your email address...'}
              className="flex-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={subState === 'loading'}
              className="btn-shimmer inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-light-primary text-white hover:bg-light-primary-container font-label text-label-md whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {subState === 'done' && <Check className="w-4 h-4" aria-hidden="true" />}
              <span>
                {subState === 'loading'
                  ? lang === 'bn'
                    ? 'পাঠানো হচ্ছে...'
                    : 'Saving...'
                  : lang === 'bn'
                    ? 'সাবস্ক্রাইব'
                    : 'Subscribe'}
              </span>
            </button>
          </form>
        </div>
        {subMsg && (
          <div className="max-w-7xl mx-auto px-4 md:px-6 pb-4">
            <p
              className={`font-label text-label-sm ${
                subState === 'error' ? 'text-light-error' : 'text-success'
              }`}
            >
              {subMsg}
            </p>
          </div>
        )}
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="shrink-0 self-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky rounded-md"
            aria-label="Smart Gadget BD"
          >
            <BrandLogo compact />
          </button>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {lang === 'bn' ? settings.addressBn : settings.addressEn}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PWAInstallButton lang={lang} />
          <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface">
            bKash
          </span>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface">
            Nagad
          </span>
          <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface">
            COD
          </span>
          {onOpenTrack && (
            <button
              type="button"
              onClick={onOpenTrack}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy hover:text-light-primary font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
            >
              <PackageSearch className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
              <span>{lang === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order'}</span>
            </button>
          )}
          {onOpenClaims && (
            <button
              type="button"
              onClick={onOpenClaims}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy hover:text-light-primary font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-brand-sky" aria-hidden="true" />
              <span>{lang === 'bn' ? 'রিটার্ন ও ওয়ারেন্টি' : 'Returns & Warranty'}</span>
            </button>
          )}
          {onOpenTradeIn && (
            <button
              type="button"
              onClick={onOpenTradeIn}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy hover:text-light-primary font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ট্রেড-ইন এক্সচেঞ্জ' : 'Trade-In'}</span>
            </button>
          )}
          {onOpenWarranty && (
            <button
              type="button"
              onClick={onOpenWarranty}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy hover:text-light-primary font-label text-label-sm text-light-on-surface transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-success" aria-hidden="true" />
              <span>{lang === 'bn' ? 'ওয়ারেন্টি চেক' : 'Warranty Check'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:border-brand-navy hover:text-light-primary font-label text-label-sm text-light-on-surface-variant transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isAdminLoggedIn
                ? lang === 'bn'
                  ? 'এডমিন প্যানেল'
                  : 'Admin Panel'
                : lang === 'bn'
                  ? 'এডমিন লগইন'
                  : 'Admin Login'}
            </span>
          </button>
          {isAdminLoggedIn && (
            <button
              type="button"
              onClick={onAdminLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-sm transition-opacity cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'লগআউট' : 'Logout'}</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
