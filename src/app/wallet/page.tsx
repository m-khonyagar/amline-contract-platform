'use client';

import Link from 'next/link';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';

export default function WalletPage() {
  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto max-w-2xl flex-grow px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 text-center md:text-right">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">مالی</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">کیف پول</h1>
          <p className="mt-2 font-medium text-slate-500 dark:text-slate-400">
            این بخش برای گردش تراکنش، شارژ و گزارش پرداخت‌ها در نسخه‌های بعدی فعال می‌شود.
          </p>
        </div>
        <div className="glass-card text-center !p-10">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
            <Icon name="money" size={32} strokeWidth={1.65} />
          </div>
          <p className="mx-auto max-w-md leading-8 text-slate-600 dark:text-slate-300">
            فعلاً وضعیت پرداخت‌ها را از مسیر نتیجهٔ پرداخت و قرارداد پیگیری کنید.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/payment/result" className="btn-primary">
              پرداخت‌های من
            </Link>
            <Link href="/support" className="btn-secondary">
              پشتیبانی
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
