import { PointerEvent, ReactNode, useRef } from 'react';

interface TiltGlowCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glowColor?: string;
  borderGlow?: string;
  as?: 'div' | 'article';
}

export function TiltGlowCard({
  children,
  className = '',
  maxTilt = 5.5,
  glowColor = 'rgba(14, 165, 233, 0.16)',
  borderGlow = 'rgba(249, 115, 22, 0.28)',
  as = 'div',
}: TiltGlowCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  };

  const resetCard = () => {
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
    el.style.setProperty('--tilt-ty', '0px');
    el.style.setProperty('--tilt-scale', '1');
    el.style.setProperty('--glow-opacity', '0');
    el.dataset.tilting = 'false';
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !canTilt()) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      el.style.setProperty('--tilt-rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--tilt-ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--tilt-ty', '-6px');
      el.style.setProperty('--tilt-scale', '1.015');
      el.style.setProperty('--glow-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--glow-y', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--glow-opacity', '1');
      el.dataset.tilting = 'true';
    });
  };

  const handlePointerLeave = () => {
    resetCard();
  };

  const sharedStyle = {
    ['--glow-color' as string]: glowColor,
    ['--border-glow' as string]: borderGlow,
  };

  if (as === 'article') {
    return (
      <article
        ref={cardRef}
        style={sharedStyle}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`tilt-glow-card relative ${className}`}
      >
        <div className="tilt-glow-spotlight" aria-hidden="true" />
        <div className="tilt-glow-rim" aria-hidden="true" />
        {children}
      </article>
    );
  }

  return (
    <div
      ref={cardRef}
      style={sharedStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-glow-card relative ${className}`}
    >
      <div className="tilt-glow-spotlight" aria-hidden="true" />
      <div className="tilt-glow-rim" aria-hidden="true" />
      {children}
    </div>
  );
}
