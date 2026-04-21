'use client';

import { useState, useEffect } from 'react';
import { useClientTheme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';
import { profileApi, type UserProfilePayload } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';

interface UserProfile extends Omit<UserProfilePayload, 'kycLevel'> {
  kycLevel?: number;
}

const INITIAL_PROFILE: UserProfile = {
  firstName: '',
  lastName: '',
  mobile: '',
  nationalId: '',
  email: '',
  alternateMobile: '',
};

export default function SettingsPage() {
  const { theme, toggleTheme, setTheme } = useClientTheme();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [notifPrefs, setNotifPrefs] = useState({
    contract: true,
    payment: true,
    system: true,
    sms: true,
  });

  useEffect(() => {
    async function loadProfile() {
      if (!isAuthenticated) {
        setProfile((prev) => ({ ...prev, mobile: user?.mobile ?? '' }));
        setLoading(false);
        return;
      }

      try {
        const response = await profileApi.get();
        setProfile({
          firstName: response.firstName || '',
          lastName: response.lastName || '',
          mobile: response.mobile || '',
          nationalId: response.nationalId || '',
          email: response.email || '',
          alternateMobile: response.alternateMobile || '',
          kycLevel: response.kycLevel,
        });
      } catch {
        setProfile((prev) => ({ ...prev, mobile: user?.mobile ?? '' }));
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [isAuthenticated, user?.mobile]);

  const handleSaveProfile = async () => {
    if (!isAuthenticated) {
      setSaveError('برای ذخیره پروفایل ابتدا وارد حساب کاربری شوید.');
      return;
    }
    setSaveError(null);
    try {
      const updated = await profileApi.update({
        firstName: profile.firstName,
        lastName: profile.lastName,
        nationalId: profile.nationalId,
        email: profile.email,
        alternateMobile: profile.alternateMobile,
      });
      setProfile((prev) => ({
        ...prev,
        ...updated,
      }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'ذخیره اطلاعات با خطا مواجه شد');
    }
  };

  const tabs = [
    { id: 'profile', label: 'پروفایل', icon: 'user' },
    { id: 'appearance', label: 'ظاهر', icon: 'palette' },
    { id: 'security', label: 'امنیت', icon: 'lock' },
    { id: 'notifications', label: 'اعلان‌ها', icon: 'bell' },
  ];

  if (loading) {
    return (
      <>
        <Header />
        <main id="page-main" className="flex flex-grow items-center justify-center px-4 py-16">
          <div className="glass-card flex items-center gap-3 px-8 py-6">
            <Icon name="loading" size={22} className="animate-spin text-primary" />
            <span className="font-medium text-slate-700 dark:text-slate-200">در حال بارگذاری تنظیمات...</span>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto max-w-4xl flex-grow px-4 py-8 sm:px-6 md:py-12">
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">تنظیمات</p>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">مرکز تنظیمات</h1>
            <p className="mt-2 font-medium text-slate-500 dark:text-slate-400">پروفایل، ظاهر، امنیت و اعلان‌ها</p>
          </div>
          <button type="button" onClick={() => router.back()} className="btn-secondary inline-flex shrink-0 items-center gap-2 self-start sm:self-auto">
            <Icon name="chevronRight" size={18} />
            بازگشت
          </button>
        </div>

        <div className="mb-6 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-black tracking-widest transition-all duration-300 ${
                activeTab === tab.id
                  ? 'scale-[1.02] bg-primary text-white shadow-lg shadow-primary/25'
                  : 'border border-slate-200/80 bg-white/80 text-slate-500 hover:border-primary/35 hover:text-primary dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-400 dark:hover:text-primary-300'
              }`}
            >
              <Icon name={tab.icon as 'user' | 'palette' | 'lock' | 'bell'} size={16} strokeWidth={1.65} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="glass-card !p-6 md:!p-8">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold dark:text-white mb-4">اطلاعات پروفایل</h2>
              <div className="rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm font-medium text-slate-800 dark:border-primary/30 dark:bg-primary/10 dark:text-slate-100">
                سطح احراز هویت شما: <strong>سطح {profile.kycLevel ?? 1}</strong> — تکمیل اطلاعات هویتی، امضا و رهگیری را ساده‌تر می‌کند.
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    نام
                  </label>
                  <input
                    type="text"
                    value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className="input-field"
                    placeholder="علی"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    نام خانوادگی
                  </label>
                  <input
                    type="text"
                    value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className="input-field"
                    placeholder="محمدی"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  شماره موبایل
                </label>
                <input
                  type="tel"
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  className="input-field font-mono"
                  placeholder="09123456789"
                  disabled
                  dir="ltr"
                  lang="en"
                />
                <p className="text-xs text-gray-500 mt-1">برای تغییر با پشتیبانی تماس بگیرید</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  موبایل جایگزین
                </label>
                <input
                  type="tel"
                  value={profile.alternateMobile || ''}
                  onChange={(e) => setProfile({ ...profile, alternateMobile: e.target.value })}
                  className="input-field font-mono"
                  placeholder="09xxxxxxxxx"
                  dir="ltr"
                  lang="en"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  کد ملی
                </label>
                <input
                  type="text"
                  value={profile.nationalId}
                  onChange={(e) => setProfile({ ...profile, nationalId: e.target.value })}
                  className="input-field font-mono"
                  placeholder="0123456789"
                  maxLength={10}
                  dir="ltr"
                  lang="en"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ایمیل
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="input-field font-en"
                  placeholder="example@email.com"
                  lang="en"
                />
              </div>

              {saveError && (
                <div className="rounded-2xl border border-red-200/80 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
                  {saveError}
                </div>
              )}

              <button type="button" onClick={handleSaveProfile} className="btn-primary">
                {saved ? (
                  <span className="inline-flex items-center gap-2">
                    <Icon name="check" size={18} />
                    ذخیره شد
                  </span>
                ) : (
                  'ذخیره تغییرات'
                )}
              </button>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold dark:text-white mb-4">ظاهر برنامه</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  تم رنگی
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      theme === 'light'
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    <div className="w-16 h-12 bg-white border rounded-lg flex items-center justify-center">
                      <div className="w-8 h-6 bg-gray-100 rounded"></div>
                    </div>
                    <p className="text-sm mt-2 dark:text-gray-300">روشن</p>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      theme === 'dark'
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    <div className="w-16 h-12 bg-gray-800 border border-gray-600 rounded-lg flex items-center justify-center">
                      <div className="w-8 h-6 bg-gray-700 rounded"></div>
                    </div>
                    <p className="text-sm mt-2 dark:text-gray-300">تاریک</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  تغییر سریع
                </label>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="btn-primary flex items-center gap-2"
                >
                  {theme === 'light' ? <Icon name="moon" size={16} /> : <Icon name="sun" size={16} />} 
                  {theme === 'light' ? 'تاریک' : 'روشن'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold dark:text-white mb-4">امنیت</h2>
              
              <div className="border-b dark:border-gray-700 pb-4">
                <h3 className="font-medium dark:text-white">تغییر رمز عبور</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">رمز عبور خود را تغییر دهید</p>
                <button type="button" className="btn-secondary" disabled title="ورود با OTP است؛ تغییر رمز در این نسخه فعال نیست">
                  تغییر رمز عبور
                </button>
              </div>

              <div className="border-b dark:border-gray-700 pb-4">
                <h3 className="font-medium dark:text-white">احراز هویت دو مرحله‌ای</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">امنیت بیشتر با 2FA</p>
                <button type="button" className="btn-secondary" disabled title="به‌زودی">
                  فعالسازی
                </button>
              </div>

              <div>
                <h3 className="font-medium dark:text-white">دستگاه‌های متصل</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">مدیریت دستگاه‌هایی که به حساب دسترسی دارند</p>
                <button type="button" className="btn-secondary" disabled title="به‌زودی">
                  مشاهده دستگاه‌ها
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold dark:text-white mb-4">اعلان‌ها</h2>
              
              <div className="space-y-3">
                {(
                  [
                    { key: 'contract' as const, label: 'اعلان‌های قرارداد', desc: 'وضعیت قراردادهای من' },
                    { key: 'payment' as const, label: 'اعلان‌های پرداخت', desc: 'یادآوری پرداخت اقساط' },
                    { key: 'system' as const, label: 'اعلان‌های سیستم', desc: 'به‌روزرسانی‌ها و اطلاعیه‌ها' },
                    { key: 'sms' as const, label: 'پیامک', desc: 'دریافت پیامک از املاین' },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/90 p-4 dark:border-slate-700/60 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0">
                      <p className="font-medium dark:text-white">{item.label}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifPrefs[item.key]}
                      onClick={() =>
                        setNotifPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))
                      }
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800 ${
                        notifPrefs[item.key] ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`flex h-full w-full items-center px-0.5 ${
                          notifPrefs[item.key] ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span className="pointer-events-none h-5 w-5 rounded-full bg-white shadow" />
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}