'use client';

import Header from '@/components/Header';
import Link from 'next/link';

const steps = [
  'انتخاب نوع قرارداد و تکمیل اطلاعات طرفین',
  'ثبت جزئیات ملک، تاریخ‌ها و مبالغ مالی',
  'بازبینی پیش‌نویس و ارسال درخواست امضا برای طرفین',
  'تکمیل امضاها، پرداخت‌های لازم و نهایی‌سازی قرارداد',
];

export default function ContractGuidePage() {
  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <section className="glass-card">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-4">راهنمای تنظیم قرارداد</h1>
            <p className="text-slate-600 dark:text-slate-300 leading-8">
              این راهنما برای آشنایی سریع با فرایند تنظیم قرارداد در املاین آماده شده است تا بتوانید بدون ابهام، قرارداد خود را ثبت و
              مدیریت کنید.
            </p>
          </section>

          <section className="glass-card">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5">مراحل کلی</h2>
            <ol className="space-y-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-slate-600 dark:text-slate-300">
                  <span className="min-w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-black">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="glass-card text-center">
            <Link href="/contracts/new" className="btn-primary inline-flex">
              شروع تنظیم قرارداد
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}

