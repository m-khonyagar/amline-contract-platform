'use client';

import Header from '@/components/Header';
import Link from 'next/link';

const guaranteeItems = [
  'ثبت مرحله‌به‌مرحله اطلاعات قرارداد با ساختار حقوقی استاندارد',
  'امضای دیجیتال مبتنی بر OTP برای طرفین قرارداد',
  'رهگیری وضعیت قرارداد و نگهداشت لاگ‌های عملیاتی',
  'پشتیبانی تخصصی در مسیر تکمیل قرارداد و اصلاحات احتمالی',
];

export default function ContractGuaranteeLandingPage() {
  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <section className="glass-card">
            <span className="text-primary text-xs font-black tracking-widest">لندینگ اختصاصی</span>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mt-3 mb-4">ضمانت قرارداد در املاین</h1>
            <p className="text-slate-600 dark:text-slate-300 leading-8">
              در املاین تلاش کرده‌ایم قراردادهای ملکی با فرایندی شفاف، قابل استناد و قابل رهگیری مدیریت شوند تا ریسک اختلافات کاهش
              پیدا کند و طرفین با اطمینان بیشتری معامله را پیش ببرند.
            </p>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5">چه مواردی تحت پوشش است؟</h2>
            <ul className="space-y-3">
              {guaranteeItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <span className="mt-2 w-2 h-2 rounded-full bg-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="glass-card text-center">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">شروع تنظیم قرارداد</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">برای استفاده از جریان کامل قرارداد هوشمند، همین حالا قرارداد جدید ثبت کنید.</p>
            <Link href="/contracts/new" className="btn-primary inline-flex">
              ایجاد قرارداد جدید
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}

