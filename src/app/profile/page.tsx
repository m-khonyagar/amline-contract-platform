'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { useAuthStore } from '@/store/authStore';
import { contractsApi, profileApi } from '@/lib/api';
import { legacyBrand } from '@/content/legacySnapshot';
import { roleLabelFa } from '@/lib/roleLabels';
import Icon from '@/components/ui/Icon';

type ProfileForm = {
  firstName: string;
  lastName: string;
  fatherName: string;
  birthDate: string;
  mobile: string;
  nationalId: string;
  email: string;
  alternateMobile: string;
  address: string;
  postalCode: string;
  province: string;
  city: string;
  bankAccountName: string;
  bankName: string;
  cardNumber: string;
  iban: string;
  competencyStatus?: string;
  shahkarVerified?: boolean;
  kycLevel?: number;
  role?: string;
};

const menuItems = [
  { label: 'قراردادهای من', href: '/contracts' },
  { label: 'پرداخت‌های من', href: '/payment/result' },
  { label: 'ثبت نیازمندی', href: '/leads' },
  { label: 'پشتیبانی', href: '/support' },
  { label: 'تنظیمات', href: '/settings' },
  { label: 'درباره ما', href: '/about-us' },
  { label: 'قوانین و مقررات', href: '/terms' },
];

const INITIAL_FORM: ProfileForm = {
  firstName: '',
  lastName: '',
  fatherName: '',
  birthDate: '',
  mobile: '',
  nationalId: '',
  email: '',
  alternateMobile: '',
  address: '',
  postalCode: '',
  province: '',
  city: '',
  bankAccountName: '',
  bankName: '',
  cardNumber: '',
  iban: '',
};

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'identity' | 'banking' | 'security'>('identity');
  const [form, setForm] = useState<ProfileForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [contractsCount, setContractsCount] = useState(0);

  useEffect(() => {
    async function loadData() {
      if (!isAuthenticated) {
        setForm((prev) => ({ ...prev, mobile: user?.mobile ?? '' }));
        setLoading(false);
        return;
      }
      try {
        const [profileRes, bankingRes, contractsRes] = await Promise.all([
          profileApi.get(),
          profileApi.getBanking(),
          contractsApi.list({ page: 1, page_size: 1 }),
        ]);
        setForm({
          firstName: profileRes.firstName || '',
          lastName: profileRes.lastName || '',
          fatherName: profileRes.fatherName || '',
          birthDate: profileRes.birthDate ? profileRes.birthDate.slice(0, 10) : '',
          mobile: profileRes.mobile || '',
          nationalId: profileRes.nationalId || '',
          email: profileRes.email || '',
          alternateMobile: profileRes.alternateMobile || '',
          address: profileRes.address || '',
          postalCode: profileRes.postalCode || '',
          province: profileRes.province || '',
          city: profileRes.city || '',
          bankAccountName: bankingRes.accountHolder || '',
          bankName: bankingRes.bankName || '',
          cardNumber: bankingRes.cardNumber || '',
          iban: bankingRes.iban || '',
          competencyStatus: profileRes.competencyStatus,
          shahkarVerified: profileRes.shahkarVerified,
          kycLevel: profileRes.kycLevel,
          role: profileRes.role,
        });
        setContractsCount(contractsRes.total || 0);
      } catch {
        setForm((prev) => ({ ...prev, mobile: user?.mobile ?? '' }));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [isAuthenticated, user?.mobile]);

  const fullName = useMemo(() => `${form.firstName} ${form.lastName}`.trim() || 'کاربر املاین', [form.firstName, form.lastName]);

  async function saveProfile() {
    if (!isAuthenticated) {
      setSaveMessage('برای ثبت اطلاعات ابتدا وارد حساب کاربری شوید.');
      return;
    }
    setSaving(true);
    setSaveMessage('');
    try {
      if (activeTab === 'banking') {
        const banking = await profileApi.updateBanking({
          accountHolder: form.bankAccountName,
          bankName: form.bankName,
          cardNumber: form.cardNumber,
          iban: form.iban,
        });
        setForm((prev) => ({
          ...prev,
          bankAccountName: banking.accountHolder,
          bankName: banking.bankName,
          cardNumber: banking.cardNumber,
          iban: banking.iban,
        }));
      } else {
        const res = await profileApi.update({
          firstName: form.firstName,
          lastName: form.lastName,
          fatherName: form.fatherName,
          birthDate: form.birthDate || undefined,
          nationalId: form.nationalId,
          email: form.email,
          alternateMobile: form.alternateMobile,
          address: form.address,
          postalCode: form.postalCode,
          province: form.province,
          city: form.city,
        });
        setForm((prev) => ({ ...prev, ...res }));
      }
      setSaveMessage('اطلاعات پروفایل با موفقیت ذخیره شد.');
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : 'ذخیره اطلاعات ناموفق بود.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto max-w-5xl flex-grow px-4 py-8 sm:px-6 md:py-12">
        <div className="space-y-8">
          <div className="text-right">
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">حساب کاربری</p>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">پروفایل و اطلاعات</h1>
            <p className="mt-2 font-medium text-slate-500 dark:text-slate-400">هویت، بانک و امنیت در یک نگاه</p>
          </div>

          <section className="glass-card !p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">حساب من</h1>
                <p className="text-slate-500 dark:text-slate-400">{fullName}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">شماره موبایل: {form.mobile || '-'}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  وضعیت شاهکار: {form.shahkarVerified ? 'تایید شده' : 'در انتظار تایید'}
                </p>
              </div>
              <div className="flex flex-col items-stretch gap-3 sm:items-end">
                <span
                  className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-[11px] font-black tracking-wide ring-1 ${
                    form.role === 'ADMIN'
                      ? 'bg-amber-500/15 text-amber-800 ring-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200'
                      : 'bg-slate-100 text-slate-600 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600/60'
                  }`}
                >
                  نقش: {roleLabelFa(form.role ?? user?.role)}
                </span>
                <div className="rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
                  <p className="text-slate-500 dark:text-slate-400">سطح احراز هویت</p>
                  <p className="font-black text-slate-900 dark:text-white">سطح {form.kycLevel ?? 1}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card !p-5">
              <p className="text-sm text-slate-500 dark:text-slate-400">قراردادهای ثبت‌شده</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{contractsCount}</p>
            </div>
            <Link href="/payment/result" className="glass-card !p-5 glass-card-hover">
              <p className="text-sm text-slate-500 dark:text-slate-400">پرداخت‌ها</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">رهگیری</p>
            </Link>
            <Link href="/contracts" className="glass-card !p-5 glass-card-hover">
              <p className="text-sm text-slate-500 dark:text-slate-400">امضای قرارداد</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">مدیریت</p>
            </Link>
          </section>

          <section className="glass-card !p-6">
            <div className="mb-6 flex flex-wrap gap-2">
              {[
                { id: 'identity', label: 'اطلاعات هویتی', icon: 'user' as const },
                { id: 'banking', label: 'اطلاعات حساب', icon: 'money' as const },
                { id: 'security', label: 'امنیت حساب', icon: 'lock' as const },
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'identity' | 'banking' | 'security')}
                  className={`inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-black tracking-widest transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'scale-[1.02] bg-primary text-white shadow-lg shadow-primary/25'
                      : 'border border-slate-200/80 bg-slate-100/80 text-slate-600 hover:border-primary/35 hover:text-primary dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-primary-300'
                  }`}
                >
                  <Icon name={tab.icon} size={16} strokeWidth={1.65} />
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-4 py-4 dark:border-slate-700/80 dark:bg-slate-800/30">
                <Icon name="loading" size={20} className="animate-spin text-primary" />
                <span className="font-medium text-slate-600 dark:text-slate-300">در حال دریافت اطلاعات حساب...</span>
              </div>
            ) : (
              <>
                {activeTab === 'identity' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input className="input-field" placeholder="نام" value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} />
                      <input className="input-field" placeholder="نام خانوادگی" value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input className="input-field" placeholder="نام پدر" value={form.fatherName} onChange={(e) => setForm((p) => ({ ...p, fatherName: e.target.value }))} />
                      <input className="input-field" type="date" placeholder="تاریخ تولد" value={form.birthDate} onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))} />
                    </div>
                    <input className="input-field" placeholder="کد ملی" value={form.nationalId} maxLength={10} onChange={(e) => setForm((p) => ({ ...p, nationalId: e.target.value }))} />
                    <input className="input-field" placeholder="ایمیل" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
                    <input className="input-field" placeholder="موبایل جایگزین" value={form.alternateMobile} onChange={(e) => setForm((p) => ({ ...p, alternateMobile: e.target.value }))} />
                    <input className="input-field" placeholder="نشانی" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input className="input-field" placeholder="استان" value={form.province} onChange={(e) => setForm((p) => ({ ...p, province: e.target.value }))} />
                      <input className="input-field" placeholder="شهر" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
                      <input className="input-field" placeholder="کد پستی" value={form.postalCode} maxLength={10} onChange={(e) => setForm((p) => ({ ...p, postalCode: e.target.value }))} />
                    </div>
                  </div>
                )}

                {activeTab === 'banking' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-4 dark:border-slate-700/80 dark:bg-slate-900/50">
                      <p className="font-bold text-slate-900 dark:text-white mb-1">اطلاعات حساب بانکی</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        برای عملیات تسویه و پرداخت کمیسیون، تکمیل اطلاعات بانکی در مرحله قرارداد استفاده می‌شود.
                      </p>
                    </div>
                    <input className="input-field" placeholder="نام صاحب حساب" value={form.bankAccountName} onChange={(e) => setForm((p) => ({ ...p, bankAccountName: e.target.value }))} />
                    <input className="input-field" placeholder="نام بانک" value={form.bankName} onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))} />
                    <input className="input-field" placeholder="شماره کارت ۱۶ رقمی" value={form.cardNumber} maxLength={16} onChange={(e) => setForm((p) => ({ ...p, cardNumber: e.target.value }))} />
                    <input className="input-field" placeholder="شماره شبا (IR...)" value={form.iban} onChange={(e) => setForm((p) => ({ ...p, iban: e.target.value }))} />
                    <p className="text-xs text-slate-500 dark:text-slate-400">این اطلاعات برای نمایش در قرارداد و تسویه‌ها استفاده می‌شود.</p>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 px-4 py-4 dark:border-slate-700/80">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">وضعیت احراز هویت</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">سطح {form.kycLevel ?? 1} فعال است.</p>
                      </div>
                      <Link className="btn-secondary !py-2 !px-4" href="/settings">جزئیات بیشتر</Link>
                    </div>
                    <div className="rounded-2xl border border-slate-200/80 px-4 py-4 dark:border-slate-700/80">
                      <p className="font-bold text-slate-900 dark:text-white">امنیت ورود</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">ورود با رمز یکبارمصرف انجام می‌شود. برای تغییر شماره ورود با پشتیبانی تماس بگیرید.</p>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={saveProfile} disabled={saving || loading || activeTab === 'security'} className="btn-primary disabled:opacity-60">
                {saving ? 'در حال ذخیره...' : activeTab === 'banking' ? 'ذخیره اطلاعات بانکی' : 'ذخیره اطلاعات هویتی'}
              </button>
              <Link href="/settings" className="btn-secondary">تنظیمات پیشرفته</Link>
            </div>
            {!!saveMessage && (
              <p
                className={`mt-4 rounded-2xl border px-4 py-3 text-sm font-medium ${
                  /موفقیت|ذخیره شد/i.test(saveMessage)
                    ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-100'
                    : 'border-red-200/80 bg-red-50/80 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-100'
                }`}
              >
                {saveMessage}
              </p>
            )}
          </section>

          <section className="glass-card !p-6">
            <h2 className="mb-5 text-xl font-black text-slate-900 dark:text-white">میانبرها</h2>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {menuItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group flex items-center justify-between rounded-2xl border border-slate-200/80 px-4 py-3.5 font-bold text-slate-700 transition-all hover:border-primary/40 hover:bg-primary/[0.04] dark:border-slate-700/80 dark:text-slate-200 dark:hover:border-primary/50"
                >
                  <span>{item.label}</span>
                  <Icon
                    name="chevronLeft"
                    size={18}
                    className="text-slate-400 transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-primary"
                  />
                </Link>
              ))}
            </div>
          </section>

          <section className="glass-card !p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">پشتیبانی املاین</h2>
                <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">۹ تا ۲۱ — پاسخگویی تلفنی</p>
              </div>
              <a
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-black text-white shadow-lg shadow-primary/25 transition hover:bg-primary-700"
                href={`tel:${legacyBrand.supportPhone}`}
              >
                <Icon name="phone" size={18} className="text-white opacity-95" strokeWidth={2} />
                {legacyBrand.supportPhone}
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

