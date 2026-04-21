'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { contractsApi, resolveApiPath, ApiError } from '@/lib/api';
import { getStatusLabel, getStatusBadgeClass } from '@/engine/stateMachine';
import Icon from '@/components/ui/Icon';
import { useAuthStore } from '@/store/authStore';

export default function ContractDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { isAuthenticated, logout } = useAuthStore();
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setContract(null);
      setError(null);
      return;
    }

    async function fetchContract() {
      try {
        setLoading(true);
        setError(null);
        const data = await contractsApi.get(id);
        setContract(data);
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          logout();
          setError('نشست شما نامعتبر است. برای مشاهدهٔ قرارداد دوباره وارد شوید.');
        } else {
          setError(err instanceof Error ? err.message : 'خطا در دریافت قرارداد');
        }
        setContract(null);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchContract();
  }, [id, isAuthenticated, logout]);

  if (!isAuthenticated) {
    return (
      <>
        <Header />
        <main id="page-main" className="container mx-auto max-w-lg flex-grow px-4 py-12 sm:px-6">
          <div className="glass-card text-center !p-10">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/20">
              <Icon name="lock" size={30} strokeWidth={1.65} />
            </div>
            <h1 className="mb-2 text-xl font-black text-slate-900 dark:text-white">مشاهده قرارداد نیاز به ورود دارد</h1>
            <p className="mb-8 text-sm font-medium text-slate-500 dark:text-slate-400">
              برای دیدن جزئیات این قرارداد، ابتدا وارد حساب کاربری شوید.
            </p>
            <Link href={`/auth/login?redirect=/contracts/${id}`} className="btn-primary inline-flex !px-10">
              ورود به حساب
            </Link>
            <div className="mt-6">
              <Link href="/contracts" className="text-sm font-bold text-primary hover:underline">
                بازگشت به قراردادها
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <Header />
        <main id="page-main" className="container mx-auto flex-grow px-4 py-12 sm:px-6">
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <Icon name="loading" size={36} className="animate-spin text-primary" />
            <p className="font-medium text-slate-600 dark:text-slate-300">در حال بارگذاری قرارداد...</p>
          </div>
        </main>
      </>
    );
  }

  if (error || !contract) {
    return (
      <>
        <Header />
        <main id="page-main" className="container mx-auto max-w-xl flex-grow px-4 py-10 sm:px-6">
          <div className="glass-card border-red-200/80 bg-red-50/90 !p-8 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-100">
            <div className="mb-3 flex items-center gap-2 font-black">
              <Icon name="alert" size={22} />
              {error ?? 'قرارداد پیدا نشد'}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/auth/login?redirect=/contracts" className="btn-primary !py-2 !px-4 text-xs">
                ورود دوباره
              </Link>
              <Link href="/contracts" className="btn-secondary !py-2 !px-4 text-xs">
                بازگشت به لیست قراردادها
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto space-y-8 flex-grow px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">جزئیات قرارداد</p>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">
              {contract.title || `قرارداد ${contract.contractType}`}
            </h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              شناسه قرارداد: <span className="font-mono text-slate-800 dark:text-slate-200">{contract.id}</span>
            </p>
          </div>
          <span className={`status-badge px-4 py-2 ${getStatusBadgeClass(contract.status as any)}`}>
            {getStatusLabel(contract.status as any)}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="glass-card !p-6">
            <h3 className="mb-3 font-black text-slate-900 dark:text-white">اطلاعات پایه</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>نوع قرارداد: {contract.contractType}</li>
              <li>نسخه فعلی: {contract.currentVersion}</li>
              <li>تاریخ ایجاد: {new Date(contract.createdAt).toLocaleDateString('fa-IR')}</li>
              <li>کد رهگیری: {contract.trackingCode || '—'}</li>
            </ul>
          </div>
          <div className="glass-card !p-6">
            <h3 className="mb-3 font-black text-slate-900 dark:text-white">وضعیت پیشرفت</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>طرفین: {contract.parties?.length ?? 0}</li>
              <li>امضاها: {contract.signatures?.length ?? 0}</li>
              <li>کمیسیون‌ها: {contract.commissions?.length ?? 0}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href={resolveApiPath(`/contracts/${id}/preview`)} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex items-center gap-2">
            <Icon name="eye" size={18} />
            مشاهده پیش‌نمایش
          </Link>
          <Link href={`/contracts/invite/${id}`} className="btn-primary inline-flex items-center gap-2">
            <Icon name="users" size={18} />
            دعوت طرف مقابل
          </Link>
          <Link href="/contracts" className="btn-secondary">
            بازگشت به لیست
          </Link>
        </div>
      </main>
    </>
  );
}
