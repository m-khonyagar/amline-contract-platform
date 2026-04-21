'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('[AppError]', error);
    }
  }, [error]);

  return (
    <>
      <Header />
    <main
      id="page-main"
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-red-500/20 dark:bg-red-950/40 dark:text-red-300">
        <Icon name="alert" size={32} strokeWidth={1.65} />
      </div>
      <h1 className="mb-2 text-xl font-black text-slate-900 dark:text-white">خطایی رخ داد</h1>
      <p className="mb-2 max-w-md text-sm font-medium text-slate-500 dark:text-slate-400">
        بخشی از صفحه به‌درستی بارگذاری نشد. می‌توانید دوباره تلاش کنید یا به خانه برگردید.
      </p>
      {process.env.NODE_ENV === 'development' && error.message && (
        <p className="mb-8 max-w-lg break-words rounded-xl bg-slate-100 px-4 py-2 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {error.message}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="btn-primary !px-8">
          تلاش مجدد
        </button>
        <Link href="/" className="btn-secondary !px-8">
          خانه
        </Link>
      </div>
    </main>
    </>
  );
}
