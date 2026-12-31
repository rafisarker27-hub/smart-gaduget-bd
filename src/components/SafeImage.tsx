import { useState } from 'react';
import { Package } from 'lucide-react';
import { ChargerProductVisual } from './ChargerProductVisual';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  label?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  label,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (src === 'svg:gan-charger') {
    return <ChargerProductVisual className={className} />;
  }

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-surface-container-high text-light-primary p-4 text-center ${fallbackClassName || className}`}
      >
        <Package className="w-8 h-8 opacity-70" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-label-sm font-label text-light-on-surface-variant line-clamp-2">
          {label || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
