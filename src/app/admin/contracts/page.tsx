'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { getStatusLabel, getStatusBadgeClass } from '@/engine/stateMachine';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { resolveApiPath } from '@/lib/api';
import Header from '@/components/Header';

export default function AdminDashboard() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const { token } = useAuthStore();

  useEffect(() => {
    if (!token) {
      setContracts([]);
      setError('');
      return;
    }

    async function fetchAll() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(resolveApiPath('/contracts?all=true'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (res.status === 401) {
            setError('نشست نامعتبر است. لطفاً دوباره وارد شوید.');
          } else if (res.status === 403) {
            setError('مشاهدهٔ همهٔ قراردادها فقط برای حساب ادمین مجاز است.');
          } else {
            setError(data?.error?.message ?? 'دریافت داده‌های پنل ادمین ناموفق بود.');
          }
          setContracts([]);
          return;
        }
        setContracts(data.items || []);
      } catch (e) {
        console.error(e);
        setError('دریافت قراردادها با خطا مواجه شد.');
        setContracts([]);
      } finally {
        setLoading(false);
      }
    }

    fetchAll();
  }, [token]);

  const handleAction = (id: string, action: string) => {
    setActionMessage(
      `عملیات «${action}» برای قرارداد ${id.slice(0, 8).toUpperCase()}… در نسخهٔ بعدی به API متصل می‌شود.`
    );
  };

  if (loading) {
    return (
      <>
        <Header />
        <main
          id="page-main"
          className="flex min-h-[50vh] flex-grow items-center justify-center px-4 py-20 text-center font-bold text-primary"
        >
          <div className="flex flex-col items-center gap-4">
            <Icon name="loading" size={36} className="animate-spin" />
            <span className="text-slate-600 dark:text-slate-300">در حال بارگذاری پنل مدیریت...</span>
          </div>
        </main>
      </>
    );
  }

  const filtered = contracts.filter(
    (c: any) => !search || c.id.includes(search) || String(c.contractType).includes(search)
  );

  return (
    <>
      <Header />
      <main id="page-main" className="mx-auto max-w-7xl animate-fade-in px-4 pb-20 sm:px-6">
        {actionMessage && (
          <div className="mb-6 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
            {actionMessage}
          </div>
        )}

        <header className="mb-16 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <span className="h-1 w-12 rounded-full bg-primary-600"></span>
              <span className="text-xs font-black tracking-[0.2em] text-slate-400">پنل مدیریت</span>
            </div>
            <h1 className="mb-2 text-4xl font-black text-slate-900 dark:text-white md:text-5xl">پنل نظارت و عملیات</h1>
            <p className="text-lg text-slate-500 dark:text-slate-400">مشاهده و فیلتر قراردادها در سطح پلتفرم</p>
          </div>
          <Link
            href="/contracts"
            className="btn-secondary inline-flex items-center gap-2 !rounded-2xl border border-slate-100 !py-4 !px-8 dark:border-slate-800"
          >
            <Icon name="chevronRight" size={18} />
            داشبورد کاربر
          </Link>
        </header>

        <div className="mb-16 grid grid-cols-1 gap-8 md:grid-cols-4">
          {[
            { label: 'کل قراردادها', value: contracts.length, icon: 'chart', color: 'from-blue-600 to-blue-700' },
            {
              label: 'در انتظار بازبینی',
              value: contracts.filter((c: any) => c.status === 'UNDER_REVIEW').length,
              icon: 'loading',
              color: 'from-amber-500 to-amber-600',
            },
            {
              label: 'قراردادهای فعال',
              value: contracts.filter((c: any) => c.status === 'ACTIVE').length,
              icon: 'zap',
              color: 'from-teal-600 to-teal-700',
            },
            {
              label: 'تکمیل‌شده',
              value: contracts.filter((c: any) => c.status === 'COMPLETED').length,
              icon: 'check',
              color: 'from-purple-600 to-purple-700',
            },
          ].map((stat, i) => (
            <div
              key={i}
              className={`glass-card relative !overflow-hidden !p-8 bg-gradient-to-br ${stat.color} border-none text-white shadow-xl`}
            >
              <div className="absolute -bottom-4 -right-4 rotate-12 opacity-10 transition-transform duration-700 group-hover:rotate-0">
                <Icon name={stat.icon as 'chart'} size={72} />
              </div>
              <p className="mb-2 text-xs font-black tracking-widest text-white/70">{stat.label}</p>
              <h3 className="text-4xl font-black">{stat.value}</h3>
            </div>
          ))}
        </div>

        <div className="glass-card relative !overflow-hidden !border-none !p-0 shadow-2xl">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-white/50 p-8 dark:border-slate-800/50 dark:bg-slate-900/50 sm:flex-row sm:items-center">
            <h3 className="text-xl font-black text-slate-800 dark:text-white">لیست قراردادها</h3>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field !rounded-xl !px-3 !py-2 !text-sm"
              placeholder="جستجو شناسه / نوع"
            />
          </div>
          {!!error && (
            <div className="mx-8 my-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-right">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/30">
                  <th className="p-6 text-[10px] font-black tracking-widest text-slate-400 md:p-8">شناسه</th>
                  <th className="p-6 text-[10px] font-black tracking-widest text-slate-400 md:p-8">نوع</th>
                  <th className="p-6 text-[10px] font-black tracking-widest text-slate-400 md:p-8">وضعیت</th>
                  <th className="p-6 text-[10px] font-black tracking-widest text-slate-400 md:p-8">زمان ثبت</th>
                  <th className="p-6 text-center text-[10px] font-black tracking-widest text-slate-400 md:p-8">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {filtered.map((c: any) => (
                  <tr key={c.id} className="group transition-all hover:bg-primary-50/20 dark:hover:bg-primary-900/5">
                    <td className="p-6 md:p-8">
                      <div className="flex items-center gap-4">
                        <div className="flex size-10 items-center justify-center rounded-2xl bg-slate-100 text-[10px] font-black text-slate-400 transition-all group-hover:bg-primary-600 group-hover:text-white dark:bg-slate-800">
                          #
                        </div>
                        <span className="font-mono text-sm font-black text-slate-500">{c.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                    </td>
                    <td className="p-6 md:p-8">
                      <div className="mb-1 text-lg font-black text-slate-800 dark:text-slate-200">{c.contractType}</div>
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-slate-300"></span>
                        <span className="text-[10px] font-black text-slate-400">
                          سازنده: {c.createdBy?.slice(0, 8) ?? '—'}…
                        </span>
                      </div>
                    </td>
                    <td className="p-6 md:p-8">
                      <span className={`status-badge ${getStatusBadgeClass(c.status)} !px-4 !py-2`}>
                        <span className="ml-2 size-2 animate-pulse rounded-full bg-current"></span>
                        {getStatusLabel(c.status)}
                      </span>
                    </td>
                    <td className="p-6 md:p-8">
                      <div className="text-sm font-black text-slate-800 dark:text-slate-200">
                        {new Date(c.createdAt).toLocaleDateString('fa-IR')}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">
                        {new Date(c.createdAt).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="p-6 md:p-8">
                      <div className="flex justify-center gap-2">
                        <Link
                          href={resolveApiPath(`/contracts/${c.id}/preview`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex size-12 items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-sm transition-all hover:scale-110 hover:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
                          aria-label="پیش‌نمایش"
                        >
                          <Icon name="eye" size={18} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleAction(c.id, 'APPROVE')}
                          className="flex size-12 items-center justify-center rounded-2xl border border-transparent bg-emerald-500/10 text-emerald-600 transition-all hover:scale-110 hover:border-emerald-500 dark:text-emerald-400"
                          aria-label="تایید"
                        >
                          <Icon name="check" size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(c.id, 'REJECT')}
                          className="flex size-12 items-center justify-center rounded-2xl border border-transparent bg-red-50 text-red-600 transition-all hover:scale-110 hover:border-red-500 dark:bg-red-950/30 dark:text-red-300"
                          aria-label="رد"
                        >
                          <Icon name="x" size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="relative overflow-hidden p-20 text-center md:p-40">
              <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[20rem] font-black opacity-[0.02]">
                خالی
              </div>
              <div className="relative z-10">
                <div className="mb-8 text-slate-300 animate-float dark:text-slate-700">
                  <Icon name="shield" size={72} />
                </div>
                <h3 className="text-2xl font-black text-slate-300 dark:text-slate-700">
                  {error ? 'داده‌ای برای نمایش نیست' : 'قراردادی ثبت نشده'}
                </h3>
                <p className="mt-4 text-slate-400 dark:text-slate-600">
                  {error || 'پس از ثبت قرارداد توسط کاربران، اینجا به‌روز می‌شود.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
