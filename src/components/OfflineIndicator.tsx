import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Lang } from '../types';

export function OfflineIndicator({ lang }: { lang: Lang }) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-24 md:bottom-6 right-4 z-50 flex items-center gap-2 rounded-full bg-warning text-white px-4 py-2 font-label text-label-sm shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        {lang === 'bn'
          ? 'অফলাইন মোড — সংরক্ষিত তথ্য দেখানো হচ্ছে'
          : 'Offline mode — showing cached content'}
      </span>
    </div>
  );
}
