'use client';

import { useState, useEffect } from 'react';
import { useClientTheme } from '@/context/ThemeContext';
import { useRouter } from 'next/navigation';

interface UserProfile {
  firstName: string;
  lastName: string;
  mobile: string;
  nationalId: string;
  email: string;
}

export default function SettingsPage() {
  const { theme, toggleTheme, setTheme } = useClientTheme();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>({
    firstName: '',
    lastName: '',
    mobile: '',
    nationalId: '',
    email: '',
  });
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    const stored = localStorage.getItem('amline_profile');
    if (stored) {
      setProfile(JSON.parse(stored));
    }
  }, []);

  const handleSaveProfile = () => {
    localStorage.setItem('amline_profile', JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { id: 'profile', label: 'پروفایل', icon: '👤' },
    { id: 'appearance', label: 'ظاهر', icon: '🎨' },
    { id: 'security', label: 'امنیت', icon: '🔒' },
    { id: 'notifications', label: 'اعلان‌ها', icon: '🔔' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => router.back()} className="btn-secondary">
            ← بازگشت
          </button>
          <h1 className="text-2xl font-bold dark:text-white">تنظیمات</h1>
        </div>

        <div className="flex gap-4 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <span className="ml-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold dark:text-white mb-4">اطلاعات پروفایل</h2>
              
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
                  className="input-field"
                  placeholder="09123456789"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">برای تغییر با پشتیبانی تماس بگیرید</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  کد ملی
                </label>
                <input
                  type="text"
                  value={profile.nationalId}
                  onChange={(e) => setProfile({ ...profile, nationalId: e.target.value })}
                  className="input-field"
                  placeholder="0123456789"
                  maxLength={10}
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
                  className="input-field"
                  placeholder="example@email.com"
                />
              </div>

              <button onClick={handleSaveProfile} className="btn-primary">
                {saved ? '✓ ذخیره شد' : 'ذخیره تغییرات'}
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
                  onClick={toggleTheme}
                  className="btn-primary flex items-center gap-2"
                >
                  {theme === 'light' ? '🌙' : '☀️'} 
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
                <button className="btn-secondary">تغییر رمز عبور</button>
              </div>

              <div className="border-b dark:border-gray-700 pb-4">
                <h3 className="font-medium dark:text-white">احراز هویت دو مرحله‌ای</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">امنیت بیشتر با 2FA</p>
                <button className="btn-secondary">فعالسازی</button>
              </div>

              <div>
                <h3 className="font-medium dark:text-white">دستگاه‌های متصل</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">مدیریت دستگاه‌هایی که به حساب دسترسی دارند</p>
                <button className="btn-secondary">مشاهده دستگاه‌ها</button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold dark:text-white mb-4">اعلان‌ها</h2>
              
              <div className="space-y-3">
                {[
                  { label: 'اعلان‌های قرارداد', desc: 'وضعیت قراردادهای من' },
                  { label: 'اعلان‌های پرداخت', desc: 'یادآوری پرداخت اقساط' },
                  { label: 'اعلان‌های سیستم', desc: 'به‌روزرسانی‌ها و اطلاعیه‌ها' },
                  { label: 'پیامک', desc: 'دریافت پیامک از املاین' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div>
                      <p className="font-medium dark:text-white">{item.label}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}