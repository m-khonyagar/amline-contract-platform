'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { leadsApi } from '@/lib/api';
import Header from '@/components/Header';
import Icon from '@/components/ui/Icon';

const INQUIRY_TYPES = [
  { value: 'RENT', label: 'اجاره' },
  { value: 'SALE', label: 'خرید' },
  { value: 'PRE_SALE', label: 'پیش‌فروش' },
  { value: 'CONSULT', label: 'مشاوره' },
];

const PROVINCES = [
  'تهران', 'البرز', 'مازندران', 'گیلان', 'خراسان رضوی', 'اصفهان', 'فارس', 'خوزستان',
  'آذربایجان شرقی', 'کرمان', 'سیستان و بلوچستان', 'سایر'
];

const BUDGET_RANGES = [
  { value: '0-500M', label: 'تا ۵۰۰ میلیون' },
  { value: '500M-1B', label: '۵۰۰ میلیون تا ۱ میلیارد' },
  { value: '1B-3B', label: '۱ تا ۳ میلیارد' },
  { value: '3B-5B', label: '۳ تا ۵ میلیارد' },
  { value: '5B+', label: 'بیش از ۵ میلیارد' },
];

export default function LeadsPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    inquiryType: 'RENT',
    province: '',
    city: '',
    budgetRange: '',
    description: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await leadsApi.create({
        name: form.name || undefined,
        mobile: form.mobile,
        inquiry_type: form.inquiryType,
        province: form.province || undefined,
        city: form.city || undefined,
        budget_range: form.budgetRange || undefined,
        description: form.description || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت نیازمندی ناموفق بود');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <Header />
        <main id="page-main" className="mx-auto flex min-h-[70vh] max-w-lg flex-grow flex-col items-center justify-center px-4 py-16">
          <div className="glass-card w-full max-w-md text-center !p-8">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
              <Icon name="check" size={32} strokeWidth={2} />
            </div>
            <h2 className="mb-2 text-xl font-black text-slate-900 dark:text-white">ثبت شد</h2>
            <p className="mb-8 text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              درخواست شما با موفقیت ثبت شد. کارشناسان ما به‌زودی با شما تماس می‌گیرند.
            </p>
            <button type="button" onClick={() => router.push('/')} className="btn-primary w-full sm:w-auto">
              بازگشت به صفحه اصلی
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="page-main" className="container mx-auto max-w-lg flex-grow px-4 py-8 md:py-12">
        <div className="mb-8 text-center md:text-right">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">نیازمندی</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">ثبت درخواست مشاوره</h1>
          <p className="mt-2 font-medium text-slate-500 dark:text-slate-400">نوع نیاز، منطقه و بودجه را مشخص کنید تا کارشناسان با شما تماس بگیرند.</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card space-y-5 !p-6 md:!p-8">
          {error && (
            <div className="rounded-2xl border border-red-200/80 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
              <span className="inline-flex items-center gap-2">
                <Icon name="alert" size={16} />
                {error}
              </span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">نام شما</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="علی محمدی"
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">
              شماره موبایل <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="09123456789"
              className="input-field font-mono"
              dir="ltr"
              lang="en"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">نوع نیاز</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INQUIRY_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setForm({ ...form, inquiryType: type.value })}
                  className={`rounded-2xl border-2 py-2.5 text-center text-xs font-black tracking-tight transition-all duration-300 ${
                    form.inquiryType === type.value
                      ? 'scale-[1.02] border-primary bg-primary/10 text-primary shadow-md shadow-primary/15 dark:bg-primary/20'
                      : 'border-slate-200/80 text-slate-600 hover:border-primary/30 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">استان</label>
            <select
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="input-field"
            >
              <option value="">انتخاب کنید</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">شهر</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="مثلاً تهران، کرج، ..."
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">بودجه تخمینی</label>
            <select
              value={form.budgetRange}
              onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
              className="input-field"
            >
              <option value="">انتخاب کنید</option>
              {BUDGET_RANGES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-black tracking-wide text-slate-500 dark:text-slate-400">توضیحات</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="توضیحات بیشتر درباره نیازمندی شما..."
              className="input-field min-h-[100px] resize-y"
              rows={3}
            />
          </div>

          <button type="submit" className="btn-primary w-full !py-4 text-base shadow-lg shadow-primary/20" disabled={submitting}>
            {submitting ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Icon name="loading" size={20} className="animate-spin" />
                در حال ثبت...
              </span>
            ) : (
              'ثبت نیازمندی'
            )}
          </button>
        </form>
      </main>
    </>
  );
}
