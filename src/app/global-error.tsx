'use client';

/**
 * خطای ریشه — بدون لایهٔ layout؛ باید html و body داشته باشد.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center text-slate-900 antialiased">
        <h1 className="mb-2 text-lg font-black">خطای غیرمنتظره</h1>
        <p className="mb-6 max-w-sm text-sm text-slate-600">لطفاً صفحه را رفرش کنید یا بعداً مراجعه کنید.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white dark:bg-white dark:text-slate-900"
        >
          تلاش مجدد
        </button>
        {process.env.NODE_ENV === 'development' && error.message && (
          <pre className="mt-8 max-w-lg overflow-auto rounded-lg bg-white p-4 text-right text-xs text-red-700">
            {error.message}
          </pre>
        )}
      </body>
    </html>
  );
}
