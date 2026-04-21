'use client';

import Header from '@/components/Header';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export default function ChatPage() {
  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto max-w-2xl flex-grow px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 text-center md:text-right">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">گفت‌وگو</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">پشتیبانی املاین</h1>
          <p className="mt-2 font-medium text-slate-500 dark:text-slate-400">
            برای پیگیری تیکت، تلفن یا استعلام قرارداد از مسیرهای زیر استفاده کنید.
          </p>
        </div>
        <div className="glass-card text-center !p-10">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
            <Icon name="ticket" size={32} strokeWidth={1.65} />
          </div>
          <p className="mx-auto mb-8 max-w-md leading-8 text-slate-600 dark:text-slate-300">
            چت زنده در این نسخه متصل نیست؛ ثبت تیکت ساختارمند سریع‌ترین راه پیگیری است.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/support" className="btn-primary inline-flex items-center gap-2">
              <Icon name="ticket" size={18} />
              رفتن به پشتیبانی
            </Link>
            <Link href="/inquiry" className="btn-secondary">
              استعلام قرارداد
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
