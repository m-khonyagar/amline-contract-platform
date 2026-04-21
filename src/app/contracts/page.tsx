'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getStatusLabel, getStatusBadgeClass } from '@/engine/stateMachine';
import { ContractCard } from '@amline-ui/design-system/components/ContractCard';
import { getNextActionHint } from '@/lib/contractNextAction';
import { contractsApi, ApiError } from '@/lib/api';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';
import { useAuthStore } from '@/store/authStore';

interface Contract {
  id: string;
  contractType: string;
  status: string;
  title?: string;
  createdAt: string;
}

const CONTRACT_TYPES: Record<string, string> = {
  RENT: 'اجاره',
  SALE: 'خرید و فروش',
  PRE_SALE: 'پیش‌فروش',
  PRE_PURCHASE: 'پیش‌خرید',
  PARTNERSHIP_CONSTRUCTION: 'مشارکت در ساخت',
  ASSIGNMENT: 'انتقال قرارداد',
  GENERAL_PROPERTY_AGREEMENT: 'قرارداد عمومی ملکی',
  LEASE_TO_OWN: 'اجاره به شرط تملیک',
  PARTITION: 'افراز',
  SETTLEMENT: 'صلح‌نامه',
};

export default function ContractsPage() {
  const { isAuthenticated, logout } = useAuthStore();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      setContracts([]);
      setError(null);
      return;
    }

    async function fetchContracts() {
      try {
        setLoading(true);
        setError(null);
        const res = await contractsApi.list({
          status: filter === 'ALL' ? undefined : filter,
        });
        setContracts(res.items as any);
      } catch (e: unknown) {
        console.error('Error fetching contracts:', e);
        if (e instanceof ApiError && e.status === 401) {
          logout();
          setError('نشست شما منقضی شده یا اعتبار ندارد. لطفاً دوباره وارد شوید.');
        } else {
          setError(e instanceof Error ? e.message : 'دریافت لیست قراردادها ناموفق بود.');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchContracts();
  }, [filter, isAuthenticated, logout]);

  const filteredContracts = contracts.filter(c => 
    !searchTerm ||
    c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    CONTRACT_TYPES[c.contractType]?.includes(searchTerm) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const statusCounts = {
    ALL: contracts.length,
    DRAFT: contracts.filter(c => c.status === 'DRAFT').length,
    ACTIVE: contracts.filter(c => c.status === 'ACTIVE').length,
    COMPLETED: contracts.filter(c => c.status === 'COMPLETED').length,
  };

  const pendingActions = contracts.filter((c) =>
    ['DRAFT', 'AWAITING_COUNTERPARTY', 'AWAITING_SIGNATURES', 'COMMISSION_PENDING', 'AWAITING_PAYMENTS'].includes(c.status)
  );

  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto flex-grow px-4 py-8 sm:px-6 md:py-12">
        <div className="animate-fade-in space-y-10 md:space-y-12">
          {/* Hero Header */}
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <div>
              <span className="mb-3 block text-[10px] font-black uppercase tracking-[0.2em] text-primary">نمای کلی قراردادها</span>
              <h1 className="text-5xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter">قراردادهای من</h1>
              <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">مدیریت هوشمند چرخه حیات قراردادهای املاک</p>
            </div>
            <Link href="/contracts/new" className="btn-primary !py-4 !px-10 text-lg group inline-flex items-center gap-2">
              <span className="text-2xl leading-none">+</span>
              ایجاد قرارداد جدید
              <Icon name="chevronLeft" size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
            </Link>
          </div>

          {!isAuthenticated && (
            <div className="flex flex-col gap-4 rounded-[2rem] border border-primary/25 bg-primary/[0.06] p-6 shadow-sm dark:bg-primary/10 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/20">
                  <Icon name="user" size={24} strokeWidth={1.65} />
                </div>
                <div>
                  <p className="font-black text-slate-900 dark:text-white">قراردادهای ثبت‌شده شما اینجا نمایش داده می‌شود</p>
                  <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">
                    برای مشاهدهٔ لیست و وضعیت، ابتدا وارد حساب کاربری شوید.
                  </p>
                </div>
              </div>
              <Link href="/auth/login?redirect=/contracts" className="btn-primary shrink-0 !px-8">
                ورود به حساب
              </Link>
            </div>
          )}

          {isAuthenticated && (
            <>
              {pendingActions.length > 0 && (
                <section className="animate-fade-up" aria-labelledby="pending-actions-heading">
                  <h2 id="pending-actions-heading" className="mb-4 text-lg font-black text-slate-900 dark:text-white md:text-xl">
                    اقدام‌های در انتظار شما
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {pendingActions.slice(0, 6).map((c) => (
                      <ContractCard
                        key={c.id}
                        href={`/contracts/${c.id}`}
                        title={c.title || CONTRACT_TYPES[c.contractType] || 'قرارداد'}
                        typeLabel={CONTRACT_TYPES[c.contractType] ?? c.contractType}
                        partiesSummary={`ثبت: ${new Date(c.createdAt).toLocaleDateString('fa-IR')} · شناسه ${c.id.slice(0, 8)}`}
                        nextAction={getNextActionHint(c.status)}
                        statusSlot={
                          <span className={`status-badge px-3 py-1.5 text-[10px] font-black ${getStatusBadgeClass(c.status as any)}`}>
                            {getStatusLabel(c.status as any)}
                          </span>
                        }
                      />
                    ))}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {Object.entries(statusCounts).map(([key, count], i) => (
                  <div
                    key={key}
                    className="group flex animate-fade-up cursor-pointer items-center justify-between p-8 glass-card"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    <div>
                      <p className="mb-2 text-[10px] font-black tracking-[0.2em] text-slate-400">
                        {key === 'ALL' ? 'مجموع' : getStatusLabel(key as any)}
                      </p>
                      <h3 className="text-4xl font-black tracking-tighter text-slate-800 dark:text-white">{count}</h3>
                    </div>
                    <div
                      className={`flex size-14 items-center justify-center rounded-2xl shadow-lg transition-transform duration-500 group-hover:scale-110 ${
                        key === 'ALL'
                          ? 'bg-primary/10 text-primary shadow-primary/5'
                          : key === 'ACTIVE'
                            ? 'bg-green-500/10 text-green-500 shadow-green-500/5'
                            : key === 'DRAFT'
                              ? 'bg-blue-500/10 text-blue-500 shadow-blue-500/5'
                              : 'bg-slate-500/10 text-slate-500 shadow-slate-500/5'
                      }`}
                    >
                      <Icon name={key === 'ALL' ? 'chart' : key === 'ACTIVE' ? 'zap' : key === 'DRAFT' ? 'doc' : 'check'} size={24} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-center gap-6 lg:flex-row">
                <div className="group relative w-full flex-grow">
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 opacity-40 transition-colors group-focus-within:text-primary">
                    <Icon name="search" size={20} />
                  </span>
                  <input
                    type="text"
                    placeholder="جستجو در عنوان، کد یا نوع قرارداد..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field !py-5 !pr-16 shadow-glass"
                  />
                </div>
                <div className="flex w-full gap-3 overflow-x-auto pb-4 scrollbar-hide lg:w-auto lg:pb-0">
                  {['ALL', 'DRAFT', 'ACTIVE', 'COMPLETED'].map((f) => (
                    <button
                      type="button"
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`whitespace-nowrap rounded-2xl px-8 py-4 text-xs font-black tracking-widest transition-all duration-300 ${
                        filter === f
                          ? 'scale-105 bg-primary text-white shadow-xl shadow-primary/20'
                          : 'border border-slate-100 bg-white text-slate-400 hover:text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {f === 'ALL' ? 'همه' : getStatusLabel(f as any)}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {error && isAuthenticated && (
            <div className="panel-muted flex flex-col gap-3 border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/25 dark:text-red-200 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-bold">{error}</p>
              <div className="flex flex-wrap gap-2">
                <Link href="/auth/login?redirect=/contracts" className="btn-primary !py-2 !px-4 text-xs">
                  ورود دوباره
                </Link>
                <button type="button" onClick={() => window.location.reload()} className="btn-secondary !py-2 !px-4 text-xs">
                  تلاش مجدد
                </button>
              </div>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="glass-card h-80 animate-pulse border-none" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredContracts.map((c) => (
                <ContractCard
                  key={c.id}
                  href={`/contracts/${c.id}`}
                  title={c.title || CONTRACT_TYPES[c.contractType] || 'قرارداد'}
                  typeLabel={CONTRACT_TYPES[c.contractType] ?? c.contractType}
                  partiesSummary={`${new Date(c.createdAt).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })} · شناسه ${c.id.slice(0, 8)}`}
                  nextAction={getNextActionHint(c.status)}
                  statusSlot={
                    <span className={`status-badge flex items-center gap-2 px-4 py-2 font-black ${getStatusBadgeClass(c.status as any)}`}>
                      <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
                      {getStatusLabel(c.status as any)}
                    </span>
                  }
                />
              ))}
              {filteredContracts.length === 0 && (
                <div className="col-span-full py-40 text-center glass-card border-dashed border-2 border-slate-200 bg-transparent shadow-none dark:border-slate-800">
                  <div className="mb-8 flex justify-center text-slate-400 animate-float">
                    <Icon name="folder" size={72} />
                  </div>
                  {!isAuthenticated ? (
                    <>
                      <h3 className="mb-4 text-3xl font-black tracking-tighter text-slate-700 dark:text-slate-200">وارد حساب شوید</h3>
                      <p className="mx-auto mb-10 max-w-md font-medium text-slate-500 dark:text-slate-400">
                        پس از ورود، قراردادهای مرتبط با شماره شما در این صفحه نمایش داده می‌شود.
                      </p>
                      <Link href="/auth/login?redirect=/contracts" className="btn-primary inline-flex !px-10">
                        ورود یا ثبت‌نام
                      </Link>
                    </>
                  ) : (
                    <>
                      <h3 className="mb-4 text-3xl font-black tracking-tighter text-slate-400">هیچ قراردادی یافت نشد</h3>
                      <p className="mx-auto mb-10 max-w-md font-medium text-slate-500">
                        با جستجوی دیگر یا تغییر فیلتر، قرارداد مورد نظر را پیدا کنید؛ یا اولین قرارداد را بسازید.
                      </p>
                      <Link href="/contracts/new" className="btn-primary inline-flex !px-10">
                        ایجاد اولین قرارداد
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <footer className="py-12 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-400 font-bold bg-white dark:bg-slate-950">
        © ۲۰۲۶ پلتفرم قرارداد املاین. تمامی حقوق محفوظ است.
      </footer>
    </>
  );
}
