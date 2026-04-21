'use client';

import Header from '@/components/Header';
import Link from 'next/link';

export default function PhoneTrackingCodeLandingPage() {
  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <section className="glass-card">
            <span className="text-primary text-xs font-black tracking-widest">لندینگ اختصاصی</span>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-3 mb-4">پیگیری قرارداد با کد رهگیری</h1>
            <p className="text-slate-600 dark:text-slate-300 leading-8">
              اگر کد رهگیری قرارداد را دارید، می‌توانید وضعیت قرارداد را سریع و آنلاین بررسی کنید. این مسیر برای اطمینان از اصالت
              اطلاعات و پیگیری وضعیت فرایند قرارداد طراحی شده است.
            </p>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">برای استعلام چه چیزی لازم است؟</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>شناسه قرارداد یا کد رهگیری معتبر</li>
              <li>ورود اطلاعات دقیق مطابق قرارداد</li>
              <li>بررسی نتیجه استعلام و وضعیت فعلی</li>
            </ul>
          </section>

          <section className="glass-card text-center">
            <Link href="/inquiry" className="btn-primary inline-flex">
              ورود به صفحه استعلام
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}

