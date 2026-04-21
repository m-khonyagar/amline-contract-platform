'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { contractsApi, resolveApiPath } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Icon from '@/components/ui/Icon';

export default function CounterpartyAcceptancePage() {
  const params = useParams();
  const router = useRouter();
  const contractId = params.contractId as string;
  const { isAuthenticated } = useAuthStore();
  
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSaving] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadContract() {
      try {
        const data = await contractsApi.get(contractId);
        setContract(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (contractId) loadContract();
  }, [contractId]);

  const handleResponse = async (action: 'ACCEPT' | 'REJECT') => {
    setError('');
    setSuccess('');
    if (!isAuthenticated) {
      setError('برای ثبت پاسخ، ابتدا باید وارد سامانه شوید.');
      router.push(`/auth/login?redirect=/contracts/invite/${contractId}`);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(resolveApiPath(`/contracts/${contractId}/respond`), {
        method: 'POST',
        body: JSON.stringify({ action, note }),
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${useAuthStore.getState().token}`
        }
      });
      
      if (res.ok) {
        setSuccess(action === 'ACCEPT' ? 'قرارداد تایید شد. اکنون منتظر امضاها هستیم.' : 'درخواست اصلاح با موفقیت ثبت شد.');
        setTimeout(() => router.push('/contracts'), 1200);
      } else {
        const err = await res.json();
        setError(err.error?.message || 'خطا در ثبت پاسخ');
      }
    } catch (e) {
      setError('خطای سیستمی');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main id="page-main" className="p-20 text-center animate-pulse text-primary-600 font-bold min-h-[40vh] flex items-center justify-center">
        در حال بارگذاری اطلاعات قرارداد...
      </main>
    );
  }
  if (!contract) {
    return (
      <main id="page-main" className="p-20 text-center text-red-500 card-modern min-h-[40vh] flex items-center justify-center">
        قرارداد یافت نشد.
      </main>
    );
  }

  return (
    <main id="page-main" className="max-w-6xl mx-auto px-4 sm:px-6 animate-fade-in pb-20">
      <div className="glass-card !p-0 border-none shadow-2xl overflow-hidden mb-16">
        <div className="bg-slate-900 p-16 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-primary-600/10 skew-x-[-20deg] translate-x-20" />
          <div className="absolute -bottom-10 -left-10 opacity-10 -rotate-12 animate-float"><Icon name="gavel" size={110} /></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-primary-400 text-xs font-black mb-8 tracking-[0.2em]">
              دعوت‌نامه رسمی حقوقی
            </div>
            <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">دعوت‌نامه رسمی تنظیم قرارداد</h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              شما توسط یکی از طرفین قرارداد برای بازبینی و تأیید نهایی مفاد حقوقی معامله دعوت شده‌اید.
            </p>
          </div>
        </div>
        
        <div className="p-12 md:p-16 bg-white dark:bg-slate-950">
          <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-10">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/20 rounded-[2rem] flex items-center justify-center text-primary-600 shadow-inner"><Icon name="doc" size={30} /></div>
              <div>
                <span className="text-xs font-black text-slate-400 tracking-widest block mb-1">نوع قرارداد دعوت شده</span>
                <span className="font-black text-3xl text-slate-800 dark:text-white">{contract.contractType}</span>
              </div>
            </div>
            <div className="glass-card !bg-slate-50 dark:!bg-slate-900 !py-4 !px-8 border-none flex flex-col items-center">
              <span className="text-[10px] font-black text-gray-400 tracking-[0.2em] mb-2">کد پیگیری</span>
              <span className="font-mono text-2xl text-primary-600 font-black tracking-widest">
                {contractId.slice(0, 8).toUpperCase()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-8 space-y-12">
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center text-xl font-black shadow-xl">۱</div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white">بازبینی متن کامل حقوقی</h3>
                </div>
                <div className="glass-card !p-2 bg-slate-100 dark:bg-slate-900 shadow-inner border-none group relative">
                  <div className="absolute inset-0 bg-primary-600/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                  <iframe 
                    src={resolveApiPath(`/contracts/${contractId}/preview`)} 
                    className="w-full h-[700px] border-none rounded-2xl bg-white"
                    title="Contract Preview"
                  />
                </div>
              </section>
            </div>

            <div className="lg:col-span-4 space-y-10">
              <section className="sticky top-28">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-xl font-black shadow-xl">۲</div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white">ثبت تصمیم نهایی</h3>
                </div>
                
                <div className="glass-card !bg-primary-50/50 dark:!bg-primary-900/10 border-primary-100 dark:border-primary-900/30 !p-10 shadow-2xl">
                  <div className="flex items-center gap-3 mb-6 text-primary-700 dark:text-primary-400">
                    <Icon name="alert" size={20} />
                    <p className="text-sm font-black leading-relaxed">
                      پیش از تایید، حتماً تمامی بندها و مبالغ درج شده را با دقت مطالعه کنید.
                    </p>
                  </div>
                  
                  <div className="space-y-4 mb-10">
                    <label className="text-xs font-black text-slate-400 tracking-widest block mr-2">توضیحات یا شروط اصلاحی</label>
                    <textarea 
                      placeholder="در صورت نیاز به اصلاح، موارد را اینجا بنویسید..." 
                      className="input-field !py-4 h-40 bg-white/80 dark:bg-slate-800/80 border-none shadow-inner"
                      value={note}
                      onChange={e => setNote(e.target.value)}
                    />
                  </div>

                  <div className="space-y-4">
                    <button 
                      onClick={() => handleResponse('ACCEPT')}
                      disabled={submitting}
                      className="w-full btn-primary !py-5 text-xl shadow-2xl shadow-primary-500/30 group animate-pulse-soft"
                    >
                      {submitting ? '...' : (
                        <div className="flex items-center justify-center gap-3">
                          <span>تأیید و امضای قرارداد</span>
                          <Icon name="chevronLeft" size={22} className="group-hover:translate-x-2 transition-transform" />
                        </div>
                      )}
                    </button>
                    <button 
                      onClick={() => handleResponse('REJECT')}
                      disabled={submitting}
                      className="w-full !py-4 rounded-2xl font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all border-2 border-transparent hover:border-red-100"
                    >
                      عدم تأیید و درخواست اصلاح
                    </button>
                    {!!error && (
                      <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/20 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                        {error}
                      </div>
                    )}
                    {!!success && (
                      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                        {success}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-10 p-8 glass-card border-none bg-slate-50/50 dark:bg-slate-900/50 text-center">
                  <div className="flex justify-center gap-4 mb-4">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] font-black text-slate-400 tracking-widest">اتصال امن</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
                    اطلاعات مرورگر، IP و زمان دقیق فعالیت شما جهت امنیت معامله و جلوگیری از جعل، در زنجیره ممیزی سیستم ثبت می‌گردد.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
