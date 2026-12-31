import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Lang } from '../types';

interface PWAInstallButtonProps {
  lang: Lang;
  className?: string;
}

export function PWAInstallButton({ lang, className = '' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange text-white hover:bg-[#ea580c] font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors ${className}`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{lang === 'bn' ? 'অ্যাপ ইনস্টল' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
          <span>{lang === 'bn' ? 'ফোনে সেভ' : 'Add App'}</span>
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-2xl flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  {lang === 'bn' ? 'আইফোনে অ্যাপ হিসেবে সেভ করুন' : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full border border-light-outline-variant inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                {lang === 'bn'
                  ? '১. Safari ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।\n২. এরপর "Add to Home Screen" বেছে নিন।'
                  : '1. Tap the Share icon in Safari.\n2. Scroll down and tap "Add to Home Screen".'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-lg bg-light-primary text-white font-label text-label-md cursor-pointer"
              >
                {lang === 'bn' ? 'ঠিক আছে' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
