'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import { getStatusBadgeClass } from '@/engine/stateMachine';
import { resolveApiPath } from '@/lib/api';

interface InquiryResult {
  found: boolean;
  contract: {
    id: string;
    trackingCode?: string | null;
    contractType: string;
    contractSubtype?: string | null;
    title?: string | null;
    status: string;
    createdAt: string;
    effectiveStartDate?: string | null;
    effectiveEndDate?: string | null;
    signedCount: number;
    partiesCount: number;
    amount?: number | null;
  };
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'پیش‌نویس',
  AWAITING_SIGNATURES: 'در انتظار امضا',
  PARTIALLY_SIGNED: 'امضای ناقص',
  AWAITING_PAYMENTS: 'در انتظار پرداخت',
  UNDER_REVIEW: 'در حال بررسی',
  AWAITING_TRACKING: 'در انتظار کد رهگیری',
  ACTIVE: 'فعال',
  COMPLETED: 'تکمیل‌شده',
};

const TYPE_LABELS: Record<string, string> = {
  RENT: 'رهن و اجاره',
  SALE: 'خرید و فروش',
  PRE_SALE: 'پیش‌فروش',
};

export default function InquiryPage() {
  const [contractId, setContractId] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InquiryResult | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractId.trim() && !trackingCode.trim()) {
      setError('حداقل یکی از فیلدهای شناسه قرارداد یا کد رهگیری را وارد کنید.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(resolveApiPath('/contracts/inquiry'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contract_id: contractId, tracking_code: trackingCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || 'استعلام ناموفق بود');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'استعلام ناموفق بود');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="text-center md:text-right">
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">استعلام عمومی</p>
            <h1 className="mb-3 text-3xl font-black tracking-tight text-slate-900 dark:text-white md:text-4xl">استعلام اصالت قرارداد</h1>
            <p className="font-medium text-slate-500 dark:text-slate-400">
              شناسه قرارداد یا کد رهگیری را وارد کنید تا وضعیت ثبت بررسی شود.
            </p>
          </div>

          <form onSubmit={onSubmit} className="glass-card space-y-4 !p-8">
            <div>
              <label htmlFor="inquiry-contract-id" className="mb-1.5 block text-xs font-black text-slate-500 dark:text-slate-400">
                شناسه قرارداد
              </label>
              <input
                id="inquiry-contract-id"
                className="input-field font-mono"
                placeholder="شناسه یکتا"
                value={contractId}
                onChange={(e) => setContractId(e.target.value)}
                dir="ltr"
                autoComplete="off"
              />
            </div>
            <div className="text-center text-xs font-bold text-slate-400">یا</div>
            <div>
              <label htmlFor="inquiry-tracking" className="mb-1.5 block text-xs font-black text-slate-500 dark:text-slate-400">
                کد رهگیری
              </label>
              <input
                id="inquiry-tracking"
                className="input-field font-mono"
                placeholder="کد رهگیری رسمی"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                dir="ltr"
                autoComplete="off"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'در حال استعلام...' : 'بررسی قرارداد'}
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              نتیجه استعلام فقط وضعیت ثبت و اطلاعات اصالت قرارداد را نمایش می‌دهد.
            </p>
          </form>

          {error && (
            <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {result?.contract && (
            <div className="glass-card !p-8 space-y-4">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">نتیجه استعلام</h2>
              <div className="panel-muted">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  این قرارداد در سامانه املاین ثبت شده و وضعیت آن از طریق اطلاعات رسمی قرارداد نمایش داده می‌شود.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><span className="text-slate-500">شناسه قرارداد:</span> <span className="font-bold">{result.contract.id}</span></div>
                <div><span className="text-slate-500">کد رهگیری:</span> <span className="font-bold">{result.contract.trackingCode || 'ثبت نشده'}</span></div>
                <div><span className="text-slate-500">نوع قرارداد:</span> <span className="font-bold">{TYPE_LABELS[result.contract.contractType] || result.contract.contractType}</span></div>
                <div>
                  <span className="text-slate-500">وضعیت:</span>{' '}
                  <span className={`status-badge ${getStatusBadgeClass(result.contract.status as any)} !px-3 !py-1`}>
                    {STATUS_LABELS[result.contract.status] || result.contract.status}
                  </span>
                </div>
                <div><span className="text-slate-500">تعداد طرفین:</span> <span className="font-bold">{result.contract.partiesCount}</span></div>
                <div><span className="text-slate-500">تعداد امضا:</span> <span className="font-bold">{result.contract.signedCount}</span></div>
                <div><span className="text-slate-500">مبلغ:</span> <span className="font-bold">{result.contract.amount ? `${result.contract.amount.toLocaleString('fa-IR')} ریال` : 'نامشخص'}</span></div>
                <div><span className="text-slate-500">تاریخ ایجاد:</span> <span className="font-bold">{new Date(result.contract.createdAt).toLocaleDateString('fa-IR')}</span></div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
