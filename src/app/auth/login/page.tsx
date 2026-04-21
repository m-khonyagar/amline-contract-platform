'use client';

import { useEffect, useState } from 'react';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Header from '@/components/Header';
import { authApi } from '@/lib/api';
import Icon from '@/components/ui/Icon';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const { login, loading, error, clearLoginError } = useAuthStore();
  
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Mobile, 2: OTP
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearLoginError();
    setOtpError(null);
    setValidationError(null);
    if (!mobile.startsWith('09') || mobile.length !== 11) {
      setValidationError('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    setOtpLoading(true);
    try {
      await authApi.sendOtp(mobile);
      setValidationError(null);
      setStep(2);
      setResendCountdown(120);
    } catch (err) {
      setOtpError(err instanceof Error ? err.message : 'ارسال OTP ناموفق بود');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(mobile, otp);
      router.push(redirect);
    } catch {
      /* پیام در useAuthStore.error نمایش داده می‌شود */
    }
  };

  useEffect(() => {
    if (step !== 2 || resendCountdown <= 0) return;
    const timer = setTimeout(() => setResendCountdown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [step, resendCountdown]);

  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow flex items-center justify-center animate-fade-in px-4 py-16 md:py-20 bg-gradient-to-br from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
        <div className="max-w-md w-full">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-primary rounded-[2rem] flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-primary/30 mx-auto mb-6 animate-float">
              <Icon name="home" size={34} />
            </div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-3 tracking-tighter">خوش آمدید</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">برای ورود به پلتفرم املاین، شماره همراه خود را وارد کنید.</p>
          </div>

          <div className="glass-card !p-10 shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-600 transition-all duration-1000 group-hover:h-2"></div>
            
            {(error || otpError || validationError) && (
              <div
                role="alert"
                className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-bold text-red-600 dark:border-red-900/30 dark:bg-red-900/20 dark:text-red-400"
              >
                <span className="inline-flex items-center gap-2">
                  <Icon name="alert" size={14} />
                  {validationError || error || otpError}
                </span>
              </div>
            )}

            <form onSubmit={step === 1 ? handleRequestOtp : handleVerify} className="space-y-6">
              {step === 1 ? (
                <div className="space-y-6 animate-slide-in">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 tracking-[0.2em] mr-2">شماره موبایل</label>
                    <div className="relative">
                      <input 
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        placeholder="۰۹..." 
                        value={mobile}
                        onChange={(e) => {
                          clearLoginError();
                          setMobile(e.target.value);
                        }}
                        className="input-field !py-5 text-2xl font-black tracking-[0.2em] text-center pr-12"
                        maxLength={11}
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 opacity-30"><Icon name="user" size={18} /></span>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary w-full !py-5 text-lg shadow-xl shadow-primary/20 group inline-flex items-center justify-center gap-2" disabled={otpLoading}>
                    {otpLoading ? 'در حال ارسال...' : 'دریافت کد تایید'}
                    {!otpLoading && (
                      <Icon name="chevronLeft" size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-slide-in">
                  <div className="space-y-3 text-center">
                    <label className="text-[10px] font-black text-slate-400 tracking-[0.2em]">کد تایید</label>
                    <input 
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="ـ ـ ـ ـ ـ ـ" 
                      value={otp}
                      onChange={(e) => {
                        clearLoginError();
                        setOtp(e.target.value);
                      }}
                      className="input-field !py-5 text-4xl font-black tracking-[0.5em] text-center bg-slate-50 dark:bg-slate-800 border-none"
                      maxLength={6}
                      autoFocus
                    />
                    <button type="button" onClick={() => setStep(1)} className="text-xs font-black text-primary hover:underline tracking-widest">
                      تغییر شماره ({mobile})
                    </button>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full !py-5 text-lg shadow-xl shadow-primary/20">
                    {loading ? 'در حال تایید...' : 'ورود به پلتفرم'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setOtpError(null);
                      setOtpLoading(true);
                      try {
                        await authApi.sendOtp(mobile);
                        setResendCountdown(120);
                      } catch (err) {
                        setOtpError(err instanceof Error ? err.message : 'ارسال مجدد کد ناموفق بود');
                      } finally {
                        setOtpLoading(false);
                      }
                    }}
                    disabled={otpLoading || resendCountdown > 0}
                    className="btn-secondary w-full"
                  >
                    {resendCountdown > 0
                      ? `ارسال مجدد کد تا ${String(Math.floor(resendCountdown / 60)).padStart(2, '0')}:${String(resendCountdown % 60).padStart(2, '0')}`
                      : 'ارسال مجدد کد تایید'}
                  </button>
                </div>
              )}
            </form>
          </div>

          <p className="text-center mt-12 text-[10px] font-black text-slate-400 tracking-[0.2em]">
            با ادامه ورود، <Link href="/terms" className="text-primary hover:underline">قوانین و شرایط استفاده</Link> را می‌پذیرید.
          </p>
        </div>
      </main>
      <footer className="py-12 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-400 font-bold bg-white dark:bg-slate-950">
        © ۲۰۲۶ پلتفرم قرارداد املاین. تمامی حقوق محفوظ است.
      </footer>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main id="page-main" className="flex min-h-[60vh] flex-grow items-center justify-center px-4 py-16">
            <div className="glass-card w-full max-w-md p-10 text-center">
              <Icon name="loading" size={28} className="mx-auto mb-4 animate-spin text-primary" />
              <p className="font-medium text-slate-600 dark:text-slate-300">در حال بارگذاری صفحه ورود...</p>
            </div>
          </main>
        </>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
