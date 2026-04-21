'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { resolveApiPath } from '@/lib/api';

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  
  const sessionId = searchParams.get('session');
  const amount = searchParams.get('amount');

  const handlePay = async (success: boolean) => {
    setProcessing(true);
    setError('');
    // Simulate API call to verify/callback
    const authority = success ? 'MOCK_OK' : 'MOCK_FAILED';
    
    try {
      const res = await fetch(
        resolveApiPath(`/payment/callback?session=${encodeURIComponent(sessionId!)}&authority=${authority}`),
        { method: 'GET' }
      );
      
      if (res.ok) {
        router.push(`/payment/result?session=${sessionId}&status=${authority}`);
      } else {
        setError('ارتباط با سرویس پرداخت برقرار نشد. لطفا دوباره تلاش کنید.');
      }
    } catch (e) {
      setError('خطای سیستمی در پردازش پرداخت رخ داد.');
    } finally {
      setProcessing(false);
    }
  };

  if (!sessionId) return <div className="p-10 text-center text-red-500 dark:text-red-300">نشست پرداخت نامعتبر است.</div>;

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-slate-200 dark:border-slate-700">
        <div className="mb-6">
          <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            <Icon name="money" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">درگاه پرداخت شبیه‌سازی شده</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">این یک محیط تست برای پلتفرم املاین است.</p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-4 mb-8 text-right space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">مبلغ قابل پرداخت:</span>
            <span className="font-bold text-lg text-slate-800 dark:text-white">{parseInt(amount || '0').toLocaleString('fa-IR')} ریال</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">شناسه تراکنش:</span>
            <span className="font-mono text-sm text-slate-800 dark:text-slate-200">{sessionId.slice(0, 8)}...</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-400">پذیرنده:</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">پلتفرم قرارداد املاین</span>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => handlePay(true)} 
            disabled={processing}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {processing ? 'در حال تایید...' : 'پرداخت موفق (تست)'}
          </button>
          <button 
            onClick={() => handlePay(false)} 
            disabled={processing}
            className="w-full py-4 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-300 rounded-xl font-medium transition-all disabled:opacity-60"
          >
            انصراف / خطای پرداخت
          </button>
        </div>
        {!!error && (
          <div className="mt-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <p className="text-xs text-slate-400 dark:text-slate-500 mt-8">
          در محیط عملیاتی، شما به درگاه بانکی رسمی (شاپرک) منتقل خواهید شد.
        </p>
      </div>
    </div>
  );
}

export default function MockPaymentPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">در حال بارگذاری درگاه...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
