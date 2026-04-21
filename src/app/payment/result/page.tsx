'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';

function ResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status');
  const session = searchParams.get('session');
  const success = status === 'MOCK_OK';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="glass-card max-w-md w-full text-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${success ? 'bg-green-100 dark:bg-green-950/30 text-green-600 dark:text-green-300' : 'bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-300'}`}>
          <span className="text-3xl font-bold">{success ? <Icon name="check" size={30} /> : <Icon name="x" size={30} />}</span>
        </div>
        
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
          {success ? 'پرداخت موفقیت‌آمیز بود' : 'پرداخت ناموفق'}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          {success 
            ? 'تراکنش شما با موفقیت ثبت شد و وضعیت قرارداد به‌روزرسانی گردید.' 
            : 'متأسفانه فرآیند پرداخت با خطا مواجه شد. در صورت کسر مبلغ، تا ۷۲ ساعت آینده به حساب شما بازگردانده می‌شود.'}
        </p>
        <div className="panel-muted text-right mb-6 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">شناسه پیگیری</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{session ? `${session.slice(0, 12)}...` : 'نامشخص'}</span>
          </div>
        </div>

        <div className="space-y-3">
          <Link href="/contracts" className="btn-primary w-full block">
            بازگشت به پنل قراردادها
          </Link>
          {!success && (
            <Link href="/contracts" className="btn-secondary w-full block">
              تلاش مجدد
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">در حال بارگذاری نتیجه...</div>}>
      <ResultContent />
    </Suspense>
  );
}
