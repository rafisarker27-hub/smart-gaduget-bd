import { useEffect, useRef } from 'react';
import { SafeImage } from './SafeImage';

export interface FlyingCartItem {
  id: number;
  img: string;
  alt: string;
  startX: number;
  startY: number;
  startSize: number;
  targetX: number;
  targetY: number;
}

interface FlyToCartLayerProps {
  items: FlyingCartItem[];
  onComplete: (id: number) => void;
}

function FlyingThumbnail({
  item,
  onComplete,
}: {
  item: FlyingCartItem;
  onComplete: (id: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete(item.id);
    };

    if (!el || typeof window === 'undefined') {
      finish();
      return;
    }

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof el.animate !== 'function') {
      finish();
      return;
    }

    const dx = item.targetX - item.startX;
    const dy = item.targetY - item.startY;
    const distance = Math.hypot(dx, dy);
    const arcLift = Math.min(180, Math.max(70, distance * 0.24));
    const midX = dx * 0.5;
    const midY = Math.min(0, dy) * 0.35 - arcLift;
    const duration = Math.min(820, Math.max(560, 480 + distance * 0.28));

    const animation = el.animate(
      [
        {
          transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
          opacity: 1,
          offset: 0,
        },
        {
          transform: `translate3d(${dx * 0.12}px, ${-arcLift * 0.38}px, 0) scale(1.06) rotate(-6deg)`,
          opacity: 1,
          offset: 0.22,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) scale(0.72) rotate(10deg)`,
          opacity: 0.96,
          offset: 0.58,
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.18) rotate(22deg)`,
          opacity: 0.25,
          offset: 1,
        },
      ],
      {
        duration,
        easing: 'cubic-bezier(0.22, 0.85, 0.3, 1)',
        fill: 'forwards',
      }
    );

    animation.onfinish = finish;
    const fallbackTimer = window.setTimeout(finish, duration + 120);

    return () => {
      window.clearTimeout(fallbackTimer);
      animation.cancel();
    };
  }, [item, onComplete]);

  const half = item.startSize / 2;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        left: `${item.startX - half}px`,
        top: `${item.startY - half}px`,
        width: `${item.startSize}px`,
        height: `${item.startSize}px`,
      }}
      className="fixed z-50 pointer-events-none rounded-xl overflow-hidden bg-light-surface-container-lowest border-2 border-brand-orange shadow-2xl will-change-transform"
    >
      <SafeImage
        src={item.img}
        alt={item.alt}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-navy/10 via-transparent to-brand-orange/15 pointer-events-none" />
    </div>
  );
}

export function FlyToCartLayer({ items, onComplete }: FlyToCartLayerProps) {
  if (items.length === 0) return null;

  return (
    <>
      {items.map((item) => (
        <FlyingThumbnail key={item.id} item={item} onComplete={onComplete} />
      ))}
    </>
  );
}
