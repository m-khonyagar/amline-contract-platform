import Link from 'next/link';
import { legacyBrand } from '@/content/legacySnapshot';
import Header from '@/components/Header';

export default function NotFound() {
  return (
    <>
      <Header />
      <main
        id="page-main"
        className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-20 text-center"
      >
        <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">{legacyBrand.appNameFa}</p>
        <h1 className="mb-2 text-6xl font-black tabular-nums text-slate-300 dark:text-slate-700">۴۰۴</h1>
        <h2 className="mb-3 text-xl font-black text-slate-900 dark:text-white">صفحه پیدا نشد</h2>
        <p className="mb-10 max-w-md text-sm font-medium text-slate-500 dark:text-slate-400">
          آدرس ممکن است اشتباه باشد یا صفحه منتقل شده باشد.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary !px-8">
            بازگشت به خانه
          </Link>
          <Link href="/support" className="btn-secondary !px-8">
            پشتیبانی
          </Link>
        </div>
      </main>
    </>
  );
}
