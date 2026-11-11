'use client';

import React, { useEffect, useRef, memo } from 'react';

interface CountUpProps {
  end: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
}

const format = (n: number, decimals: number) =>
  n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * Animated number that writes straight to the DOM on each animation frame,
 * so counting never triggers React re-renders.
 */
export const CountUp = memo(function CountUp({
  end,
  prefix = '',
  suffix = '',
  duration = 1.2,
  decimals = 0,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // Last displayed value, so a changed `end` animates from where the number is now (not from 0)
  const current = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const render = (n: number) => {
      current.current = n;
      el.textContent = `${prefix}${format(n, decimals)}${suffix}`;
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      render(end);
      return;
    }

    let animId: number;
    const from = current.current;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / (duration * 1000));
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      render(progress < 1 ? from + (end - from) * eased : end);
      if (progress < 1) animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [end, duration, prefix, suffix, decimals]);

  return (
    <span ref={ref}>
      {prefix}
      {format(0, decimals)}
      {suffix}
    </span>
  );
});
