import { MouseEvent, useEffect, useState } from 'react';
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Lang } from '../types';
import { SafeImage } from './SafeImage';

interface ZoomableImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  zoomScale?: number;
  lang?: Lang;
  enableLightbox?: boolean;
  showHintBadge?: boolean;
}

export function ZoomableImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  wrapperClassName = 'w-full h-full',
  zoomScale = 1.28,
  lang = 'bn',
  enableLightbox = false,
  showHintBadge = false,
}: ZoomableImageProps) {
  const [hovering, setHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  return (
    <>
      <div
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => {
          setHovering(false);
          setOrigin({ x: 50, y: 50 });
        }}
        onMouseMove={handleMouseMove}
        onClick={enableLightbox ? () => setLightboxOpen(true) : undefined}
        onKeyDown={
          enableLightbox
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }
            : undefined
        }
        role={enableLightbox ? 'button' : undefined}
        tabIndex={enableLightbox ? 0 : undefined}
        aria-label={
          enableLightbox
            ? lang === 'bn'
              ? `${alt} বড় করে দেখুন`
              : `Inspect ${alt} fullscreen`
            : undefined
        }
        className={`relative overflow-hidden select-none ${
          enableLightbox ? 'cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-brand-sky' : ''
        } ${wrapperClassName}`}
      >
        <div
          style={{
            transformOrigin: `${origin.x}% ${origin.y}%`,
            transform: hovering ? `scale(${zoomScale})` : 'scale(1)',
          }}
          className="w-full h-full transition-transform duration-200 ease-out will-change-transform"
        >
          <SafeImage src={src} alt={alt} className={className} />
        </div>

        {/* Subtle zoom icon indicator on hover */}
        {showHintBadge ? (
          <div
            className={`pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary/85 text-light-on-primary backdrop-blur-md font-label text-label-sm shadow-md transition-all duration-250 ${
              hovering ? 'opacity-100 scale-100' : 'opacity-90 scale-95'
            }`}
          >
            {hovering ? (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                <span>{lang === 'bn' ? 'বড় করতে ক্লিক করুন' : 'Click for full view'}</span>
              </>
            ) : (
              <>
                <ZoomIn className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
                <span>{lang === 'bn' ? 'মাউস নিয়ে জুম করুন' : 'Hover to zoom'}</span>
              </>
            )}
          </div>
        ) : (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-2 right-2 w-7 h-7 rounded-full bg-light-primary/80 text-white backdrop-blur-sm flex items-center justify-center shadow-sm transition-all duration-200 ${
              hovering ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Fullscreen Lightbox Modal (Product Detail & click-to-inspect) */}
      {enableLightbox && lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          className="fixed inset-0 z-50 bg-light-primary/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-slide-down"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-in relative w-full max-w-2xl bg-light-surface-container-lowest rounded-2xl border border-white/20 shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <p className="font-title text-title-md text-light-on-surface truncate">{alt}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLightboxZoomed((z) => !z)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-brand-navy font-label text-label-sm text-light-primary cursor-pointer"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'bn' ? 'স্বাভাবিক' : 'Reset'}</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'bn' ? '২x জুম' : '2x Zoom'}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label={lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                  onClick={() => {
                    setLightboxOpen(false);
                    setLightboxZoomed(false);
                  }}
                  className="p-1.5 rounded-full hover:bg-light-surface-container-low cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div
              onMouseMove={handleMouseMove}
              onClick={() => setLightboxZoomed((z) => !z)}
              className={`relative aspect-square w-full overflow-hidden bg-light-surface-container-low ${
                lightboxZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <div
                style={{
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: lightboxZoomed ? 'scale(2.1)' : 'scale(1)',
                }}
                className="w-full h-full transition-transform duration-250 ease-out"
              >
                <SafeImage src={src} alt={alt} className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
