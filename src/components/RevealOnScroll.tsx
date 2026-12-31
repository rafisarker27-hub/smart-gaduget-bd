import { ReactNode, useEffect, useRef, useState } from 'react';

type RevealVariant = 'up' | 'left' | 'right' | 'scale';

interface RevealOnScrollProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}

const VARIANT_CLASS: Record<RevealVariant, string> = {
  up: 'animate-slide-up',
  left: 'animate-slide-left',
  right: 'animate-slide-right',
  scale: 'animate-reveal-scale',
};

export function RevealOnScroll({
  children,
  variant = 'up',
  delay = 0,
  className = '',
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={visible && delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
      className={`${visible ? VARIANT_CLASS[variant] : 'opacity-0 translate-y-4'} ${className}`}
    >
      {children}
    </div>
  );
}
