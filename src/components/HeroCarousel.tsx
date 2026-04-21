'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import { heroSliderSlides } from '@/content/productCopy';

const INTERVAL_MS = 6000;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const n = heroSliderSlides.length;
  const go = useCallback(
    (dir: -1 | 1) => {
      setIndex((i) => (i + dir + n) % n);
    },
    [n]
  );

  useEffect(() => {
    if (reducedMotion || n <= 1) return;
    const t = window.setInterval(() => go(1), INTERVAL_MS);
    return () => window.clearInterval(t);
  }, [go, n, reducedMotion]);

  return (
    <div
      className="relative mx-auto aspect-[21/10] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-slate-200/90 bg-slate-100 shadow-elevated ring-1 ring-white/40 dark:border-slate-700/90 dark:bg-slate-900 dark:shadow-elevated-dark dark:ring-white/5 sm:aspect-[2/1]"
      role="region"
      aria-roledescription="carousel"
      aria-label="معرفی خدمات املاین"
    >
      {heroSliderSlides.map((slide, i) => (
        <div
          key={slide.src}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            i === index ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
          }`}
          aria-hidden={i !== index}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            className="object-cover object-center"
            sizes="(max-width: 896px) 100vw, 896px"
            priority={i === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent pointer-events-none" />
        </div>
      ))}

      <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[2] flex items-center gap-2">
        {heroSliderSlides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`اسلاید ${i + 1} از ${n}`}
            aria-current={i === index}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => go(-1)}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-[2] flex size-10 sm:size-11 items-center justify-center rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-white shadow-lg border border-slate-200/80 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        aria-label="اسلاید قبلی"
      >
        <Icon name="chevronRight" size={22} />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-[2] flex size-10 sm:size-11 items-center justify-center rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-white shadow-lg border border-slate-200/80 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 transition-colors"
        aria-label="اسلاید بعدی"
      >
        <Icon name="chevronLeft" size={22} />
      </button>
    </div>
  );
}
