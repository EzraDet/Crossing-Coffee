import { useEffect, useRef, useState, type CSSProperties } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lightweight GPU-accelerated parallax offset hook driven by requestAnimationFrame.
 * Returns a ref to attach to the non-moving outer wrapper and a transform style for
 * the inner background layer (`translate3d(0, offset, 0)`).
 */
export function useParallax(speed = 0.25, maxOffset = 72) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) {
      setOffset(0);
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // When element starts near the top (hero), shift gently with scrollY
      const raw =
        rect.top + window.scrollY <= 120
          ? window.scrollY * speed
          : -((rect.top + rect.height / 2 - window.innerHeight / 2) * speed);
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw));
      setOffset(Number(clamped.toFixed(1)));
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [speed, maxOffset]);

  const style: CSSProperties = {
    transform: `translate3d(0, ${offset}px, 0)`,
  };

  return { ref, offset, style };
}

/**
 * Subtle one-shot scroll reveal motion using IntersectionObserver.
 * Respects prefers-reduced-motion.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  threshold = 0.12
) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(() =>
    typeof window === 'undefined' ? true : prefersReducedMotion()
  );

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) {
      setIsVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}
