'use client';

import Header from '@/components/Header';
import Link from 'next/link';
import { legacyBrand, legacyValueProps } from '@/content/legacySnapshot';

export default function AboutUsPage() {
  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="max-w-5xl mx-auto space-y-10">
          <section className="glass-card">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-4">درباره املاین</h1>
            <p className="text-slate-600 dark:text-slate-300 leading-8">
              {legacyBrand.appNameFa} پلتفرم قراردادهای هوشمند ملکی است که با تمرکز بر امنیت حقوقی، سرعت اجرا و تجربه کاربری فارسی
              طراحی شده است. هدف ما این است که فرایند قراردادهای خرید، فروش، رهن و اجاره به‌صورت شفاف، آنلاین و قابل پیگیری انجام شود.
            </p>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">ماموریت ما</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-8">
              ایجاد زیرساخت امن و قابل اعتماد برای تنظیم قراردادهای ملکی، کاهش اختلافات حقوقی، و کمک به کاربران برای تصمیم‌گیری آگاهانه
              در معاملات.
            </p>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6">ارزش‌هایی که ارائه می‌کنیم</h2>
            <ul className="space-y-3">
              {legacyValueProps.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <span className="mt-2 w-2 h-2 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">ارتباط با ما</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-3">ساعات پاسخگویی: {legacyBrand.supportHours}</p>
            <a href={`tel:${legacyBrand.supportPhone}`} className="text-primary font-black">
              تماس مستقیم: {legacyBrand.supportPhone}
            </a>
            <div className="mt-6">
              <Link href="/support" className="btn-primary inline-flex">
                ثبت درخواست پشتیبانی
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

