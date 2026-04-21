'use client';

import { useEffect } from 'react';

/**
 * ویجت گفتگوی آنلاین (Goftino). با متغیر NEXT_PUBLIC_GOFTINO_ID فعال می‌شود.
 * مقدار پیش‌فرض محصول مرجع: TAnBm8
 */
export default function GoftinoScript() {
  useEffect(() => {
    const id = process.env.NEXT_PUBLIC_GOFTINO_ID;
    if (!id || typeof document === 'undefined') return;
    if (document.querySelector(`script[data-goftino="${id}"]`)) return;

    const script = document.createElement('script');
    script.async = true;
    script.dataset.goftino = id;
    const stored = localStorage.getItem(`goftino_${id}`);
    script.src = stored
      ? `https://www.goftino.com/widget/${id}?o=${encodeURIComponent(stored)}`
      : `https://www.goftino.com/widget/${id}`;
    document.head.appendChild(script);
  }, []);

  return null;
}
